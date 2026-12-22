'use strict';
/**
 * Solves the yard from any position. Runs in a worker, so it must stay one self-contained function.
 *
 * Every step costs 1 whichever robot takes it, so robots are interchangeable and a position is just
 * (crate cells, robot cells). Layer k of the search holds positions reached with k pushes; one move is
 * "a robot walks to a crate and pushes it". Robots that do not push only move when it matters: off the
 * tile the crate goes to, or across a passage the crate is about to close. The search is repeated with a wider beam and other
 * heuristic weights until it has seen everything or time is up, keeping the shortest solution.
 *
 * job: { w, solid, goals, crates, robots } with cells as y * w + x
 * returns [[robot cell, direction], ...] or null when no solution was found
 */
function solveCrates({ w, solid, goals, crates, robots }, budget = 1200) {
  const INF = 1e6, end = performance.now() + budget;
  const cells = [], id = {};
  solid.forEach((s, c) => { if (!s) { id[c] = cells.length; cells.push(c); } });
  const n = cells.length, next = cells.map(c => [-w, 1, w, -1].map(d => id[c + d] ?? -1));
  const goalList = goals.map(c => id[c]), isGoal = new Uint8Array(n);
  goalList.forEach(g => { isGoal[g] = 1; });
  const asc = (a, b) => a - b, name = list => String.fromCharCode(...list);

  function distances(from, blocked) {
    const out = new Int32Array(n).fill(INF), queue = [from];
    out[from] = 0;
    for (const c of queue) for (const t of next[c]) if (t >= 0 && out[t] === INF && !blocked?.[t]) { out[t] = out[c] + 1; queue.push(t); }
    return out;
  }
  const walk = cells.map((_, c) => distances(c));

  // Per goal: pushes a lone crate needs, and the same plus walking round the crate at each turn.
  const pushCost = [], soloCost = [], alive = new Uint8Array(n);
  for (const goal of goalList) {
    const cost = new Int32Array(n).fill(INF), queue = [goal];
    cost[goal] = 0;
    for (const c of queue) {
      alive[c] = 1;
      for (let d = 0; d < 4; d++) {
        const p = next[c][d];
        if (p >= 0 && cost[p] === INF && next[p][d] >= 0) { cost[p] = cost[c] + 1; queue.push(p); }
      }
    }
    pushCost.push(cost);
    const best = new Int32Array(n * 4).fill(INF), buckets = [[]]; // robot stands on side d of the crate
    const relax = (c, d, g) => { if (g < best[c * 4 + d]) { best[c * 4 + d] = g; (buckets[g] ??= []).push([c, d]); } };
    for (let d = 0; d < 4; d++) if (next[goal][d] >= 0) relax(goal, d, 0);
    for (let g = 0; g < buckets.length; g++) for (const [c, d] of buckets[g] || []) {
      if (best[c * 4 + d] < g) continue;
      const block = new Uint8Array(n); block[c] = 1;
      const round = distances(next[c][d], block), p = next[c][d];
      for (let e = 0; e < 4; e++) if (next[c][e] >= 0 && round[next[c][e]] < INF) relax(c, e, g + round[next[c][e]]);
      if (next[p][d] >= 0) relax(p, d, g + 1);
    }
    soloCost.push(cells.map((_, c) => Math.min(...best.subarray(c * 4, c * 4 + 4))));
  }

  /** Hungarian algorithm: cheapest crate -> goal matching. */
  function assign(list, table) {
    const rows = list.length, cols = goalList.length;
    if (rows > cols) return [INF, []];
    const u = Array(rows + 1).fill(0), v = Array(cols + 1).fill(0), match = Array(cols + 1).fill(0), way = Array(cols + 1).fill(0);
    for (let i = 1; i <= rows; i++) {
      const low = Array(cols + 1).fill(INF * 10), used = Array(cols + 1).fill(false);
      let j0 = 0; match[0] = i;
      while (match[j0]) {
        used[j0] = true;
        const i0 = match[j0]; let j1 = 0, delta = INF * 10;
        for (let j = 1; j <= cols; j++) if (!used[j]) {
          const cur = table[j - 1][list[i0 - 1]] - u[i0] - v[j];
          if (cur < low[j]) { low[j] = cur; way[j] = j0; }
          if (low[j] < delta) { delta = low[j]; j1 = j; }
        }
        for (let j = 0; j <= cols; j++) if (used[j]) { u[match[j]] += delta; v[j] -= delta; } else low[j] -= delta;
        j0 = j1;
      }
      while (j0) { match[j0] = match[way[j0]]; j0 = way[j0]; }
    }
    let sum = 0; const pairs = [];
    for (let j = 1; j <= cols; j++) if (match[j]) { const c = list[match[j] - 1]; sum += table[j - 1][c]; pairs.push([c, goalList[j - 1]]); }
    return [sum, pairs];
  }

  /** Crates stuck for good together with crate c, or null while c can still move. */
  function frozen(crate, c, block) {
    block[c] = 1;
    let stuck = [c];
    for (const d of [0, 1]) {
      const a = next[c][d], b = next[c][d ^ 2];
      if (a < 0 || b < 0 || block[a] || block[b] || !alive[a] && !alive[b]) continue; // blocked along this axis
      const near = crate[a] && frozen(crate, a, block.slice()) || crate[b] && frozen(crate, b, block.slice());
      if (!near) return null;
      stuck = stuck.concat(near);
    }
    return stuck;
  }

  const layouts = new Map(); // crate layout -> what is known about it, null when it is a dead end
  function layout(list, moved) {
    const k = name(list);
    let info = layouts.get(k);
    if (info !== undefined) return info;
    info = null;
    const crate = new Uint8Array(n);
    for (const c of list) crate[c] = 1;
    if (moved === undefined || !frozen(crate, moved, new Uint8Array(n))?.some(c => !isGoal[c])) {
      const [bound] = assign(list, pushCost);
      if (bound < INF) {
        const [estimate, pairs] = assign(list, soloCost), todo = bound ? pairs.filter(([c, g]) => c !== g) : [];
        // A robot reaches a crate from where it stands or from another crate's goal.
        const near = todo.map(([c]) => [Math.min(INF, ...todo.filter(p => p[0] !== c).map(p => walk[c][p[1]])), walk[c]]);
        info = { k, list, crate, bound, estimate, near, pushes: null, reach: [], area: null };
      }
    }
    layouts.set(k, info);
    return info;
  }
  function pushesOf(info) {
    if (info.pushes) return info.pushes;
    info.pushes = [];
    for (const c of info.list) for (let d = 0; d < 4; d++) {
      const to = next[c][d], stand = next[c][d ^ 2];
      if (to < 0 || stand < 0 || info.crate[to] || info.crate[stand] || !alive[to]) continue;
      const after = layout(info.list.map(x => x === c ? to : x).sort(asc), to);
      if (after) info.pushes.push({ stand, c, to, after, parts: split(info, to, after) });
    }
    return info.pushes;
  }
  /** Which connected area each free tile belongs to. */
  function areas(info) {
    if (info.area) return info.area;
    const area = info.area = new Int16Array(n).fill(-1);
    for (let c = 0, count = 0; c < n; c++) if (area[c] < 0 && !info.crate[c]) { distances(c, info.crate).forEach((d, t) => { if (d < INF) area[t] = count; }); count++; }
    return area;
  }
  /** The areas a push leaves behind, as lists of tiles, or null when it does not close a passage. */
  function split(info, to, after) {
    const before = areas(info), now = areas(after), parts = new Map();
    for (let c = 0; c < n; c++) if (c !== to && before[c] === before[to] && now[c] >= 0) { if (!parts.has(now[c])) parts.set(now[c], []); parts.get(now[c]).push(c); }
    return parts.size > 1 ? [...parts.values()] : null;
  }
  /** Where a robot that does not push may be when the crate moves: [[tile, steps], ...]. */
  function options(at, robot, { stand, to, parts }, robots) {
    const free = t => t !== stand && t !== to && !at.crate[t] && !robots.includes(t);
    const out = robot === to ? next[to].filter(t => t >= 0 && free(t)).map(t => [t, 1]) : [[robot, 0]];
    if (!parts) return out;
    const reach = at.reach[robot] ??= distances(robot, at.crate);
    for (const part of parts) {
      if (out.some(([t]) => part.includes(t))) continue;
      let best = -1;
      for (const t of part) if (free(t) && reach[t] < INF && (best < 0 || reach[t] < reach[best])) best = t;
      if (best >= 0) out.push([best, reach[best]]);
    }
    return out;
  }

  const start = { at: layout(crates.map(c => id[c]).sort(asc)), robots: robots.map(c => id[c]).sort(asc), g: 0 };
  if (!start.at) return null;
  if (!start.at.bound) return [];

  function beam(size, boxWeight, walkWeight, depth, limit) {
    let best = null, complete = true, layer = [start];
    const seen = new Map([[start.at.k + '|' + name(start.robots), 0]]);
    while (layer.length) {
      if (--depth < 0) return [best, false];
      const children = new Map();
      for (const node of layer) {
        if (performance.now() > end) return [best, false];
        const { at, robots } = node;
        for (const robot of robots) {
          const reach = at.reach[robot] ??= distances(robot, at.crate);
          for (const push of pushesOf(at)) {
            const { stand, c, to, after } = push, d = reach[stand];
            // If another robot is already standing there, it is the one to push.
            if (d === INF || d && robots.includes(stand)) continue;
            const cost = node.g + d + 1;
            if (cost + after.bound >= limit) continue;
            let plans = [[[], [], cost]]; // [where the others end up, their moves, total cost]
            if (push.parts || to !== robot && robots.includes(to)) {
              for (const r of robots) if (r !== robot) {
                const choices = options(at, r, push, robots);
                plans = plans.flatMap(([ends, moves, g]) => choices.filter(([t]) => !ends.includes(t))
                  .map(([t, steps]) => [[...ends, t], steps ? [...moves, [r, t]] : moves, g + steps]));
              }
            } else plans[0][0] = robots.filter(r => r !== robot);
            for (const [ends, moves, g] of plans) {
              if (g + after.bound >= limit) continue;
              const left = [...ends, c].sort(asc), k = after.k + '|' + name(left);
              if ((children.get(k)?.g ?? INF) <= g || (seen.get(k) ?? INF) <= g) continue;
              const child = { at: after, robots: left, g, k, parent: node, robot, push, moves };
              if (after.bound) children.set(k, child); else { best = child; limit = g; }
            }
          }
        }
      }
      layer = [...children.values()];
      if (layer.length > size) {
        complete = false;
        for (const node of layer) {
          let walking = 0;
          for (const [near, row] of node.at.near) walking += Math.min(near, ...node.robots.map(r => row[r])) - 1;
          node.score = node.g + boxWeight * node.at.estimate + walkWeight * walking;
        }
        layer = layer.sort((a, b) => a.score - b.score).slice(0, size);
      }
      for (const node of layer) seen.set(node.k, node.g);
    }
    return [best, complete];
  }

  let best = null;
  const weights = [[1.6, 0.8], [1.3, 0.8], [2, 0.5], [1, 1]];
  for (let turn = 0, size = 60; performance.now() < end; turn++, size = Math.min(20000, size * 1.7 | 0)) {
    const [found, complete] = beam(size, ...weights[turn % 4], 2 * start.at.bound + 20 + 10 * turn, best?.g ?? INF);
    best = found || best;
    if (complete) break;
  }
  if (!best) return null;

  // Unroll pushes into single steps.
  const chain = [], out = [];
  for (let node = best; node.parent; node = node.parent) chain.unshift(node);
  for (const { parent, robot, push, moves } of chain) {
    const robotAt = new Uint8Array(n), go = (a, b) => { out.push([cells[a], next[a].indexOf(b)]); robotAt[a] = 0; robotAt[b] = 1; };
    for (const r of parent.robots) robotAt[r] = 1;
    for (const [from, to] of [...moves, [robot, push.stand]]) {
      const back = distances(to, parent.at.crate), path = [from];
      while (path.at(-1) !== to) path.push(next[path.at(-1)].find(t => t >= 0 && back[t] < back[path.at(-1)]));
      // Robots met on the way relay the walk: the front one goes first.
      let last = path.length - 1;
      for (let i = last - 1; i >= 0; i--) if (robotAt[path[i]]) { for (let k = i; k < last; k++) go(path[k], path[k + 1]); last = i; }
    }
    go(push.stand, push.c);
  }
  return out;
}

/**
 * positions: every position of this attempt, the start first and the current one last.
 * Solves the current one or, if it is a dead end, the latest one that can still be solved.
 * returns { back: steps to rewind, moves } or null
 */
function rescue({ yard, positions }) {
  const solve = (i, budget) => solveCrates({ ...yard, ...positions[i] }, budget);
  let bad = positions.length - 1, moves = solve(bad, 1200);
  if (moves) return { back: 0, moves };
  let good = -1; // solvable positions all come before unsolvable ones
  while (bad - good > 1) {
    const mid = (good + bad) >> 1, found = solve(mid, 600);
    if (found) { good = mid; moves = found; } else bad = mid;
  }
  return moves && { back: positions.length - 1 - good, moves };
}

if (typeof module !== 'undefined') module.exports = { solveCrates, rescue };
