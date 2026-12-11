/**
 * Pathfinding algorithms for the Graph Lab. Same idea as sorting.js and
 * searching.js: every algorithm is a GENERATOR that yields one event at a time.
 *
 * Grid:  g = { rows, cols, walls: Set of "r,c" strings }
 * Cells: [row, col] arrays
 *
 * Events:
 *   { type: "visit",  r, c, visited, line, message }   a cell was explored
 *   { type: "path",   r, c, index, length, line, message }   one cell of the final path
 *   { type: "nopath", visited, line, message }          end could not be reached
 */

const DIRS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

export const key = (r, c) => r + "," + c;

function neighbors(r, c, g) {
  const out = [];
  for (const [dr, dc] of DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nc < 0 || nr >= g.rows || nc >= g.cols) continue;
    if (g.walls.has(key(nr, nc))) continue;
    out.push([nr, nc]);
  }
  return out;
}

/* Walks the parent links backwards from the end, then yields the path in order. */
function* tracePath(parent, start, end, visited) {
  const path = [[end[0], end[1]]];
  let cur = key(end[0], end[1]);
  while (cur !== key(start[0], start[1])) {
    const p = parent.get(cur);
    path.push(p);
    cur = key(p[0], p[1]);
  }
  path.reverse();
  for (let i = 0; i < path.length; i++) {
    yield {
      type: "path",
      r: path[i][0],
      c: path[i][1],
      index: i,
      length: path.length - 1,
      visited,
      line: 3,
      message:
        i === path.length - 1
          ? `Path complete: ${path.length - 1} steps from start to end, after exploring ${visited} cells.`
          : `Tracing the shortest route back through parent links (step ${i} of ${path.length - 1}).`,
    };
  }
}

/* -------------------------------- BFS --------------------------------- */
export function* bfs(g, start, end) {
  const queue = [start];
  const seen = new Set([key(start[0], start[1])]);
  const parent = new Map();
  let visited = 0;

  while (queue.length) {
    const [r, c] = queue.shift();
    visited++;
    yield {
      type: "visit",
      r,
      c,
      visited,
      line: 2,
      message: `Taking (${r}, ${c}) from the front of the queue. ${queue.length} cell(s) still waiting.`,
    };
    if (r === end[0] && c === end[1]) {
      yield* tracePath(parent, start, end, visited);
      return;
    }
    for (const [nr, nc] of neighbors(r, c, g)) {
      const k = key(nr, nc);
      if (!seen.has(k)) {
        seen.add(k);
        parent.set(k, [r, c]);
        queue.push([nr, nc]);
      }
    }
  }
  yield { type: "nopath", visited, line: 6, message: "The queue is empty and the end was never reached: no path exists." };
}

/* -------------------------------- DFS --------------------------------- */
export function* dfs(g, start, end) {
  const stack = [[start[0], start[1], null]];
  const seen = new Set();
  const parent = new Map();
  let visited = 0;

  while (stack.length) {
    const [r, c, p] = stack.pop();
    const k = key(r, c);
    if (seen.has(k)) continue;
    seen.add(k);
    if (p) parent.set(k, p);
    visited++;
    yield {
      type: "visit",
      r,
      c,
      visited,
      line: 2,
      message: `Popping (${r}, ${c}) from the top of the stack and going deeper. ${stack.length} cell(s) stacked.`,
    };
    if (r === end[0] && c === end[1]) {
      yield* tracePath(parent, start, end, visited);
      return;
    }
    const nbrs = neighbors(r, c, g);
    for (let i = nbrs.length - 1; i >= 0; i--) {
      const [nr, nc] = nbrs[i];
      if (!seen.has(key(nr, nc))) stack.push([nr, nc, [r, c]]);
    }
  }
  yield { type: "nopath", visited, line: 6, message: "The stack is empty and the end was never reached: no path exists." };
}

/* ------------------------------ Dijkstra ------------------------------ */
export function* dijkstra(g, start, end) {
  const dist = new Map([[key(start[0], start[1]), 0]]);
  const parent = new Map();
  const done = new Set();
  const pq = [[0, start[0], start[1]]];
  let visited = 0;

  while (pq.length) {
    let best = 0;
    for (let i = 1; i < pq.length; i++) if (pq[i][0] < pq[best][0]) best = i;
    const [d, r, c] = pq.splice(best, 1)[0];
    const k = key(r, c);
    if (done.has(k)) continue;
    done.add(k);
    visited++;
    yield {
      type: "visit",
      r,
      c,
      visited,
      line: 2,
      message: `Closest unfinished cell is (${r}, ${c}) at distance ${d} from the start.`,
    };
    if (r === end[0] && c === end[1]) {
      yield* tracePath(parent, start, end, visited);
      return;
    }
    for (const [nr, nc] of neighbors(r, c, g)) {
      const nk = key(nr, nc);
      const nd = d + 1;
      if (!dist.has(nk) || nd < dist.get(nk)) {
        dist.set(nk, nd);
        parent.set(nk, [r, c]);
        pq.push([nd, nr, nc]);
      }
    }
  }
  yield { type: "nopath", visited, line: 6, message: "No cells are left to explore and the end was never reached: no path exists." };
}

/* -------------------------------- A* ---------------------------------- */
export function* aStar(g, start, end) {
  const h = (r, c) => Math.abs(r - end[0]) + Math.abs(c - end[1]);
  const gScore = new Map([[key(start[0], start[1]), 0]]);
  const parent = new Map();
  const closed = new Set();
  const open = [[h(start[0], start[1]), h(start[0], start[1]), start[0], start[1]]];
  let visited = 0;

  while (open.length) {
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i][0] < open[best][0] || (open[i][0] === open[best][0] && open[i][1] < open[best][1])) best = i;
    }
    const [f, hh, r, c] = open.splice(best, 1)[0];
    const k = key(r, c);
    if (closed.has(k)) continue;
    closed.add(k);
    visited++;
    const gg = gScore.get(k);
    yield {
      type: "visit",
      r,
      c,
      visited,
      line: 2,
      message: `Cell (${r}, ${c}): g = ${gg} (steps so far) + h = ${hh} (estimate to end) = f ${f}. Lowest f goes first.`,
    };
    if (r === end[0] && c === end[1]) {
      yield* tracePath(parent, start, end, visited);
      return;
    }
    for (const [nr, nc] of neighbors(r, c, g)) {
      const nk = key(nr, nc);
      const ng = gg + 1;
      if (!gScore.has(nk) || ng < gScore.get(nk)) {
        gScore.set(nk, ng);
        parent.set(nk, [r, c]);
        open.push([ng + h(nr, nc), h(nr, nc), nr, nc]);
      }
    }
  }
  yield { type: "nopath", visited, line: 6, message: "The open list is empty and the end was never reached: no path exists." };
}

/* Runs a generator to completion and returns its events as a plain array. */
export function runPathfinding(fn, g, start, end) {
  return Array.from(fn(g, start, end));
}