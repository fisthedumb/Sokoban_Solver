"""Student entry point. See README.md for the API and scoring rules.

How it works
------------
Cells are bits of an int, so a flood fill is a few shifts. Every step costs 1
whichever robot makes it, so robots are interchangeable: a state is
(boxes bitmask, robots bitmask).

1. beam():  layer k holds states reached with k pushes; one move is "a robot
            walks to a box and pushes it". Repeated with wider beams and
            different heuristic weights, each run bounded by the best cost so far.
2. exact(): A* over single steps with an admissible heuristic. Proves small maps
            optimal and covers what beam() cannot express (walking *before* a
            push blocks the way).
3. polish(): exact() on sliding windows of the best path of large maps.

Pushes only see dead squares and frozen boxes as deadlocks; anything subtler is
left to the search.
"""
import gc
import heapq
import time
from collections import deque

from sokoban import sokoban_goal_state

INF = 10 ** 6
WEIGHTS = ((1.6, 0.8), (1.3, 0.8), (2.0, 0.5), (1.0, 1.0))  # (box, walk) heuristic weights
MAX_NODES = 1_200_000  # ponytail: fixed memory cap (~1 GB), scale with RAM if it is known


def bits(mask):
    out = []
    while mask:
        low = mask & -mask
        out.append(low)
        mask ^= low
    return out


def assign(rows):
    """Hungarian algorithm: cheapest row -> column matching. Returns (cost, pairs)."""
    n, m = len(rows), len(rows[0]) if rows else 0
    if n > m:
        return INF, []
    u, v, match, way = [0] * (n + 1), [0] * (m + 1), [0] * (m + 1), [0] * (m + 1)
    for i in range(1, n + 1):
        match[0], j0 = i, 0
        low, used = [INF * 10] * (m + 1), [False] * (m + 1)
        while match[j0]:
            used[j0] = True
            i0, j1, delta = match[j0], 0, INF * 10
            row, ui = rows[i0 - 1], u[i0]
            for j in range(1, m + 1):
                if not used[j]:
                    cur = row[j - 1] - ui - v[j]
                    if cur < low[j]:
                        low[j], way[j] = cur, j0
                    if low[j] < delta:
                        delta, j1 = low[j], j
            for j in range(m + 1):
                if used[j]:
                    u[match[j]] += delta
                    v[j] -= delta
                else:
                    low[j] -= delta
            j0 = j1
        while j0:
            j1 = way[j0]
            match[j0] = match[j1]
            j0 = j1
    pairs = [(match[j] - 1, j - 1) for j in range(1, m + 1) if match[j]]
    return sum(rows[i][j] for i, j in pairs), pairs


class Solver:
    def __init__(self, state):
        # One column of padding on each side keeps shifts from wrapping between rows.
        width = self.width = state.width + 2

        def mask(cells):
            return sum(1 << ((y + 1) * width + x + 1) for x, y in cells)

        self.floor = mask((x, y) for x in range(state.width) for y in range(state.height)
                          if (x, y) not in state.obstacles)
        self.start = mask(state.boxes), mask(state.robots)
        self.goals = mask(state.storage) & self.floor
        self.goal_list = bits(self.goals)
        self.walk = {c: self.distances(c, self.floor) for c in bits(self.floor)}
        self.push_cost, self.solo_cost, self.alive = {}, {}, 0
        for goal in self.goal_list:
            self.goal_tables(goal)
            for cell in self.push_cost[goal]:
                self.alive |= cell
        self.configs = {}

    def move(self, cell, d):  # d: 0 up, 1 right, 2 down, 3 left; d ^ 2 is the opposite
        return (cell >> self.width, cell << 1, cell << self.width, cell >> 1)[d] & self.floor

    def distances(self, source, free):
        width, seen, front, d, out = self.width, source, source, 0, {}
        while front:
            for cell in bits(front):
                out[cell] = d
            front = (front << 1 | front >> 1 | front << width | front >> width) & free & ~seen
            seen |= front
            d += 1
        return out

    # ---- heuristics ------------------------------------------------------

    def goal_tables(self, goal):
        """push_cost: pushes to bring a lone box to goal. solo_cost: the same plus the
        walking a single robot needs to get round the box at every turn."""
        cost, queue = {goal: 0}, deque([goal])
        while queue:
            cell = queue.popleft()
            for d in range(4):
                prev = self.move(cell, d)
                if prev and prev not in cost and self.move(prev, d):
                    cost[prev] = cost[cell] + 1
                    queue.append(prev)
        self.push_cost[goal] = cost

        best = {(goal, d): 0 for d in range(4) if self.move(goal, d)}
        heap = [(0, goal, d) for _, d in best]
        while heap:
            g, cell, side = heapq.heappop(heap)  # robot stands on `side` of the box
            if best[cell, side] < g:
                continue
            around = self.distances(self.move(cell, side), self.floor & ~cell)
            steps = [(cell, d, around.get(self.move(cell, d), INF)) for d in range(4)]
            prev = self.move(cell, side)
            if self.move(prev, side):
                steps.append((prev, side, 1))
            for c, d, w in steps:
                if g + w < best.get((c, d), INF):
                    best[c, d] = g + w
                    heapq.heappush(heap, (g + w, c, d))
        solo = self.solo_cost[goal] = {}
        for (cell, _), g in best.items():
            solo[cell] = min(g, solo.get(cell, INF))

    def frozen(self, boxes, box, block=0):
        """Bitmask of boxes that are stuck forever together with `box`, or 0."""
        block |= box
        stuck = box
        for d in (0, 1):
            a, b = self.move(box, d), self.move(box, d ^ 2)
            if not a or not b or (a | b) & block or not (a | b) & self.alive:
                continue  # this axis is blocked for good
            near = (a & boxes and self.frozen(boxes, a, block)
                    or b & boxes and self.frozen(boxes, b, block))
            if not near:
                return 0
            stuck |= near
        return stuck

    def config(self, boxes, moved=0):
        """(pushes lower bound, box estimate, [(walk estimate, distance row)]), None if dead."""
        info = self.configs.get(boxes, 0)
        if info != 0:
            return info
        if len(self.configs) > 400_000:
            self.configs.clear()
        info, cells = None, bits(boxes)
        if not (moved and self.frozen(boxes, moved) & ~self.goals):
            bound, _ = assign([[self.push_cost[g].get(b, INF) for g in self.goal_list] for b in cells])
            if bound < INF:
                estimate, pairs = assign([[self.solo_cost[g].get(b, INF) for g in self.goal_list]
                                          for b in cells])
                todo = [(cells[i], self.goal_list[j]) for i, j in pairs
                        if cells[i] != self.goal_list[j]]
                # A robot reaches a box from where it stands or from another box's goal.
                info = bound, estimate, [
                    (min((self.walk[b].get(g, INF) for c, g in todo if c != b), default=INF),
                     self.walk[b]) for b, _ in todo] if bound else []
        self.configs[boxes] = info
        return info

    # ---- beam search over pushes -----------------------------------------

    def pushes(self, boxes):
        out, stands = [], 0
        for box in bits(boxes):
            for d in range(4):
                to, stand = self.move(box, d), self.move(box, d ^ 2)
                if not to & self.alive & ~boxes or not stand & ~boxes:
                    continue
                after = boxes ^ box | to
                info = self.config(after, to)
                if info:
                    out.append((stand, box, to, after, info[0]))
                    stands |= stand
        return out, stands

    def beam(self, size, weights, depth, limit, deadline):
        """Returns (goal node cheaper than limit or None, whole space was searched).
        Gives up after `depth` pushes, so a narrow beam cannot wander forever.
        Node: (boxes, robots, cost, parent, walking robot, cell a blocking robot stepped to)."""
        width, now = self.width, time.monotonic
        box_weight, walk_weight = weights
        best, complete = None, True
        layer, seen = [(*self.start, 0, None, 0, 0)], {self.start: 0}
        while layer:
            depth -= 1
            if depth < 0:
                return best, False
            groups, children = {}, {}
            for node in layer:
                groups.setdefault(node[0], []).append(node)
            for boxes, nodes in groups.items():
                if now() > deadline:
                    return best, False
                pushes, stands = self.pushes(boxes)
                free, reach = self.floor & ~boxes, {}
                for node in nodes:
                    robots, cost = node[1], node[2]
                    for robot in bits(robots):
                        dist = reach.get(robot)
                        if dist is None:
                            dist, front, done, d = {}, robot, robot, 0
                            while front:
                                for cell in bits(front & stands):
                                    dist[cell] = d
                                front = (front << 1 | front >> 1 | front << width
                                         | front >> width) & free & ~done
                                done |= front
                                d += 1
                            reach[robot] = dist
                        for stand, box, to, after, bound in pushes:
                            d = dist.get(stand)
                            # If another robot is already there, it is the one to push.
                            if d is None or d and stand & robots:
                                continue
                            g = cost + d + 1
                            if g + bound >= limit:
                                continue
                            if to & robots and to != robot:  # that robot steps aside first
                                g += 1
                                near = (to << 1 | to >> 1 | to << width | to >> width) & free & ~robots & ~stand
                                moves = [(robots ^ robot ^ to | box | c, c) for c in bits(near)]
                                if g + bound >= limit:
                                    continue
                            else:
                                moves = ((robots ^ robot | box, 0),)
                            for after_robots, aside in moves:
                                key = after, after_robots
                                old = children.get(key)
                                if old and old[2] <= g or seen.get(key, INF) <= g:
                                    continue
                                child = (after, after_robots, g, node, robot, aside)
                                if bound:
                                    children[key] = child
                                elif g < limit:
                                    best, limit = child, g
            layer = list(children.values())
            if len(layer) > size:
                complete = False
                ranked = []
                for i, node in enumerate(layer):
                    if not i & 1023 and now() > deadline:
                        return best, False
                    _, estimate, rows = self.config(node[0])
                    robots, walking = bits(node[1]), 0
                    for near, row in rows:
                        for robot in robots:
                            d = row.get(robot, INF)
                            if d < near:
                                near = d
                        walking += near - 1
                    ranked.append((node[2] + box_weight * estimate + walk_weight * walking, i))
                ranked.sort()
                layer = [layer[i] for _, i in ranked[:size]]
            for node in layer:
                seen[node[0], node[1]] = node[2]
        return best, complete

    def steps(self, node):
        """Expand a beam node into the list of (boxes, robots) after every single step."""
        chain = []
        while node[3]:
            chain.append(node)
            node = node[3]
        boxes, robots = self.start
        out = [self.start]
        for after, _, _, _, robot, aside in reversed(chain):
            box, to = boxes & ~after, after & ~boxes
            d = next(d for d in range(4) if self.move(box, d) == to)
            stand = self.move(box, d ^ 2)
            if aside:
                robots = robots ^ to | aside
                out.append((boxes, robots))
            dist = self.distances(stand, self.floor & ~boxes)
            path = [robot]
            while path[-1] != stand:
                path.append(next(c for c in (self.move(path[-1], d) for d in range(4))
                                 if c and dist.get(c, INF) < dist[path[-1]]))
            # Robots met on the way relay the walk: the front one goes first.
            end = len(path) - 1
            for i in reversed([i for i, c in enumerate(path[:-1]) if c & robots]):
                for k in range(i, end):
                    robots = robots ^ path[k] | path[k + 1]
                    out.append((boxes, robots))
                end = i
            boxes, robots = after, robots ^ stand | box
            out.append((boxes, robots))
        return out

    # ---- exact search over single steps ----------------------------------

    def exact(self, start, end, limit, max_nodes, deadline):
        """A* from start to `end` (None: any goal) with cost < limit.
        Returns (list of states or None, search was completed)."""
        width, floor = self.width, self.floor
        box_cache, robot_cache = {}, {}
        end_boxes, end_robots = map(bits, end) if end else ((), ())

        def matching(cells, targets):
            return assign([[self.walk[c].get(t, INF) for t in targets] for c in bits(cells)])[0]

        def h(state):
            boxes, robots = state
            known = box_cache.get(boxes)
            if known is None:
                if end:
                    known = matching(boxes, end_boxes), 0
                else:
                    info = self.config(boxes)
                    known = (info[0], boxes & ~self.goals) if info else (INF, 0)
                box_cache[boxes] = known
            bound, todo = known
            key = robots if end else (robots, todo)
            walking = robot_cache.get(key)
            if walking is None:
                if end:
                    walking = matching(robots, end_robots)
                else:  # some robot still has to walk up to some box
                    walking = min((self.walk[b].get(r, INF) for b in bits(todo) for r in bits(robots)),
                                  default=1) - 1
                robot_cache[key] = walking
            return max(bound, walking) if end else bound + walking

        f = h(start)
        if f >= limit:
            return None, True
        buckets = [[] for _ in range(limit)]
        buckets[f].append((start, 0))
        cost, parent, expanded = {start: 0}, {start: None}, 0
        while f < limit:
            if not buckets[f]:
                f += 1
                continue
            state, g = buckets[f].pop()
            if cost[state] < g:
                continue
            boxes, robots = state
            if state == end or not end and not boxes & ~self.goals:
                path = []
                while state:
                    path.append(state)
                    state = parent[state]
                return path[::-1], True
            expanded += 1
            if expanded > max_nodes or not expanded & 255 and time.monotonic() > deadline:
                return None, False
            g += 1
            for robot in bits(robots):
                for left, right in ((0, 1), (0, width), (1, 0), (width, 0)):
                    cell = robot << left >> right & floor & ~robots
                    if not cell:
                        continue
                    child = boxes, robots ^ robot | cell
                    if cell & boxes:
                        to = cell << left >> right & floor & ~boxes & ~robots
                        if not to:
                            continue
                        child = boxes ^ cell | to, child[1]
                    if cost.get(child, INF) <= g:
                        continue
                    child_f = g + h(child)
                    if child_f < limit:
                        cost[child], parent[child] = g, state
                        buckets[child_f].append((child, g))
                        f = min(f, child_f)
        return None, True

    def polish(self, path, deadline):
        """Re-solve windows of the path exactly, from the end backwards, growing the window."""
        size = 8
        while time.monotonic() < deadline:
            first = max(0, len(path) - 1 - size)
            while time.monotonic() < deadline:
                last = min(len(path) - 1, first + size)
                end = None if last == len(path) - 1 else path[last]
                better, _ = self.exact(path[first], end, last - first, 20_000, deadline)
                if better:
                    path = path[:first] + better + path[last + 1:]
                if not first:
                    break
                first = max(0, first - size // 2)
            if size >= len(path):
                break
            size += 4
        return path

    def search(self, begin, timebound):
        """Best path found as a list of (boxes, robots), or None."""
        # Leave room for a slow machine, interpreter start-up and freeing memory.
        beam_end, final_end = begin + 0.78 * timebound, begin + 0.88 * timebound
        path, limit, size, turn = None, INF, 40, 0
        info = self.config(self.start[0])
        while info and time.monotonic() < (beam_end if path else final_end):
            depth = 2 * info[0] + 20 + 10 * turn
            node, complete = self.beam(size, WEIGHTS[turn % len(WEIGHTS)], depth, limit,
                                       beam_end if path else final_end)
            if node:
                path, limit = self.steps(node), node[2]
            if complete:
                better, proved = self.exact(self.start, None, min(limit, 5000), MAX_NODES, final_end)
                path = better or path
                if proved:
                    return path
                break
            turn += 1
            size = min(int(size * 1.6), MAX_NODES // depth)
        return path and self.polish(path, final_end)


def solve(initial_state, timebound=120):
    """Return a goal SokobanState with a valid parent chain, or False."""
    begin = time.monotonic()
    if timebound <= 0:
        return False
    if sokoban_goal_state(initial_state):
        return initial_state

    collecting = gc.isenabled()
    gc.disable()  # millions of small tuples and no cycles: the collector only costs time
    try:
        solver = Solver(initial_state)
        path = solver.search(begin, timebound)
    finally:
        if collecting:
            gc.enable()
    if not path:
        return False

    # Replay on real states, which also restores the robot numbering.
    def cells(mask):
        return {((c.bit_length() - 1) % solver.width - 1, (c.bit_length() - 1) // solver.width - 1)
                for c in bits(mask)}

    current = initial_state
    for boxes, robots in path[1:]:
        boxes, robots = cells(boxes), cells(robots)
        current = next(s for s in current.successors()
                       if s.boxes == boxes and set(s.robots) == robots)
    return current
