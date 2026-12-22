"""Generate original levels for the game with the solver in ../../New folder.

    python make_levels.py            # check every level in ../levels.js
    python make_levels.py --new 40   # breed new levels for 40 s per slot, rewrite levels.js

Each level is hill-climbed from a random room towards a difficulty target. Difficulty
counts long solutions, switching box and robot, and detours. Par is the proven optimum. Levels with several
robots are only kept if no robot can be left out.
"""
import argparse
import json
import random
import re
import sys
import time
from multiprocessing import Pool
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / "New folder"))
from solution import Solver, bits  # noqa: E402
from sokoban import SokobanState, sokoban_goal_state  # noqa: E402

LEVELS = HERE.parent / "levels.js"
# Hand-made openers: they teach one idea each.
TUTORIAL = [
    ["#######", "#     #", "#@ $ .#", "#     #", "#######"],
    ["#######", "#@    #", "# $$  #", "#   ..#", "#     #", "#######"],
]
TEAM_TUTORIAL = [["########", "#@ $  .#", "####$###", "   # #  ", "   #.#  ", "   #@#  ", "   ###  "]]
# (robots, boxes, width, height, difficulty targets), easiest first
SLOTS = [(1, 1, 4, 4, (7, 10)), (1, 2, 5, 4, (15, 19, 23, 28)), (1, 2, 5, 5, (33, 38)),
         (1, 3, 6, 5, (43, 48, 54, 60)), (1, 4, 6, 6, (66, 73, 80, 88, 96, 105)),
         (2, 2, 5, 5, (45, 50, 55, 60)), (2, 2, 6, 5, (65, 70, 75)), (2, 3, 6, 6, (80, 86, 92, 98, 104, 110)),
         (2, 4, 7, 5, (112, 116, 120, 125, 130, 136)),
         (3, 2, 6, 5, (62, 68, 74)), (3, 3, 6, 5, (80, 87, 94, 101, 108, 115)),
         (3, 4, 7, 5, (100, 106, 112, 118, 124, 130, 136, 142, 148, 154))]

NOT_A_TEAM = 1000  # per idle robot, so the climb still sees which room is closer


def parse(rows):
    at = {(x - 1, y - 1): c for y, row in enumerate(rows) for x, c in enumerate(row)}
    w, h = max(map(len, rows)) - 2, len(rows) - 2

    def find(chars):
        return [p for p, c in at.items() if c in chars]

    inside, todo = set(), find("@+")  # everything the robots cannot reach is solid
    while todo:
        x, y = todo.pop()
        if (x, y) in inside or at.get((x, y), "#") == "#":
            continue
        inside.add((x, y))
        todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    walls = {(x, y) for x in range(w) for y in range(h)} - inside
    return SokobanState("START", 0, None, w, h, tuple(sorted(find("@+"), key=lambda p: (p[1], p[0]))),
                        frozenset(find("$*")), frozenset(find(".+*")), frozenset(walls))


def optimum(state, limit=400, nodes=80_000):
    """(solver, optimal path or None, proven)"""
    solver = Solver(state)
    deadline = time.monotonic() + 60
    path = None
    for size, depth in ((60, 90), (400, 150)):
        node, complete = solver.beam(size, (1.6, 0.8), depth, limit, deadline)
        if node:
            path, limit = solver.steps(node), node[2]
        if complete:
            break
    if not path and not complete:
        return solver, None, False
    better, proved = solver.exact(solver.start, None, limit, nodes, deadline)
    return solver, better or path, proved


def pushes(path):
    """[(robot number, box number)] for every push"""
    out = []
    robots = {r: i for i, r in enumerate(bits(path[0][1]))}
    boxes = {b: i for i, b in enumerate(bits(path[0][0]))}
    for (b0, r0), (b1, r1) in zip(path, path[1:]):
        robot = robots[r1 & ~r0] = robots.pop(r0 & ~r1)
        if b0 != b1:
            box = boxes[b1 & ~b0] = boxes.pop(b0 & ~b1)
            out.append((robot, box))
    return out


def interest(state):
    if sokoban_goal_state(state):
        return -1, None
    solver, path, proved = optimum(state)
    if not path or not proved:
        return -1, None
    done = pushes(path)
    switches = sum(a != b for a, b in zip(done, done[1:]))
    detour = len(done) - solver.config(solver.start[0])[0]
    robots = state.robots
    score = 3 * switches + 3 * detour + 0.6 * len(path) - 0.35 * len(bits(solver.floor))
    if len(robots) > 1:
        needed = 0
        for r in robots:  # every robot must matter
            left = tuple(q for q in state.robots if q != r)
            fewer = SokobanState("S", 0, None, state.width, state.height, left,
                                 state.boxes, state.storage, state.obstacles)
            _, other, sure = optimum(fewer, nodes=30_000)
            if other is None and sure:
                needed += 1
        # ... and work together: boxes that pass from one robot to another
        shared = len(set(done)) - len({box for _, box in done})
        score += 12 * needed + 10 * shared
        score -= NOT_A_TEAM * (len(robots) - needed + (not shared))
    return score, path


def text(state):
    rows = []
    for y in range(-1, state.height + 1):
        row = ""
        for x in range(-1, state.width + 1):
            p = x, y
            wall = p in state.obstacles or not (0 <= x < state.width and 0 <= y < state.height)
            goal = p in state.storage
            row += ("#" if wall else "+" if goal and p in state.robots else "*" if goal and p in state.boxes
                    else "." if goal else "@" if p in state.robots else "$" if p in state.boxes else " ")
        rows.append(row)
    return rows


def breed(job):
    seed, nr, nb, w, h, target, seconds = job
    rng = random.Random(seed)
    cells = [(x, y) for x in range(w) for y in range(h)]

    def build(walls, robots, boxes, goals):
        if walls & {*robots, *boxes, *goals} or set(robots) & boxes or len(set(robots)) < nr \
                or len(boxes) < nb or len(goals) < nb or len(boxes & goals) > nb // 2:
            return None
        rows = text(SokobanState("S", 0, None, w, h, tuple(robots), frozenset(boxes),
                                 frozenset(goals), frozenset(walls)))
        state = parse(rows)
        if not (state.boxes | state.storage).isdisjoint(state.obstacles):
            return None
        return state

    worst = -10 ** 6  # levels are ranked by distance to the target, 0 is perfect
    best, top, end = None, worst, time.monotonic() + seconds
    current, level = None, worst
    while time.monotonic() < end and top < -1:
        if current is None:
            pool = rng.sample(cells, len(cells))
            k = rng.randint(len(cells) // 5, len(cells) // 3)
            genes = (set(pool[:k]), pool[k:k + nr], set(pool[k + nr:k + nr + nb]),
                     set(pool[k + nr + nb:k + nr + 2 * nb]))
            stale = 0
        else:
            genes = tuple(type(g)(g) for g in current)
            for _ in range(rng.choice((1, 1, 2, 3))):
                kind, cell = rng.randrange(5), rng.choice(cells)
                if kind < 2:
                    genes[0].symmetric_difference_update({cell})
                elif kind == 2:
                    genes[1][rng.randrange(nr)] = cell
                else:
                    group = genes[kind - 1]
                    group.discard(rng.choice(sorted(group)))
                    group.add(cell)
        state = build(*genes)
        score, found = interest(state) if state else (-1, None)
        score = -abs(score - target)
        if found and score >= level:
            stale = 0 if score > level else stale + 1
            current, level = genes, score
            if score > top:
                best, top = state, score
        else:
            stale += 1
        if stale > 250:
            current, level = None, worst
    return (top, text(best)) if top > -NOT_A_TEAM / 2 else None


def encode(rows):
    """Level dict for levels.js; the solution is replayed on the original rules."""
    state = parse(rows)
    rows = text(state)  # rectangular, unreachable tiles filled in
    solver, path, proved = optimum(state, nodes=1_000_000)
    assert path and proved, "\n".join(rows)
    moves, current = "", state
    cell = lambda p: 1 << ((p[1] + 1) * solver.width + p[0] + 1)
    for boxes, robots in path[1:]:
        current = next(s for s in current.successors() if sum(map(cell, s.boxes)) == boxes
                       and sum(map(cell, s.robots)) == robots)
        robot, direction = current.action.split()
        moves += robot + direction[0]
    assert sokoban_goal_state(current)
    return dict(map=rows, par=len(path) - 1, solution=moves)


def load():
    return json.loads(re.sub(r"^.*?=\s*|;\s*$", "", LEVELS.read_text(encoding="utf-8"), flags=re.S))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--new", type=float, metavar="SECONDS", help="breed new levels")
    parser.add_argument("--seed", type=int, default=1)
    args = parser.parse_args()
    if not args.new:
        levels = load()
        for i, level in enumerate(levels, 1):
            fresh = encode(level["map"])
            assert fresh["par"] == level["par"] == len(level["solution"]) // 2, f"level {i}"
        print(len(levels), "levels solvable, every par is optimal")
        return
    jobs = [(args.seed * 1000 + i, *slot, args.new) for i, slot in enumerate(
        (*size, target) for *size, targets in SLOTS for target in targets)]
    with Pool() as pool:
        bred = pool.map(breed, jobs, chunksize=1)
    print("distance to target:", [r and round(r[0], 1) for r in bred])
    chapters = {1: list(TUTORIAL), 2: list(TEAM_TUTORIAL), 3: []}
    for robots, chapter in chapters.items():
        chapter += [r[1] for r, job in zip(bred, jobs) if r and job[1] == robots]
    levels = [encode(rows) for chapter in chapters.values() for rows in chapter]
    LEVELS.write_text("// Generated by tools/make_levels.py\nconst LEVELS = "
                      + json.dumps(levels, indent=1) + ";\n", encoding="utf-8")
    print(len(levels), "levels written, pars:", [v["par"] for v in levels])


if __name__ == "__main__":
    main()
