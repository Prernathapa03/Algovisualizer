export const GRID_ROWS = 15;
export const GRID_COLS = 30;

export const DEFAULT_START = [7, 4];
export const DEFAULT_END = [7, 25];

export const pathfindingMeta = {
  bfs: {
    key: "bfs",
    label: "BFS",
    full: "Breadth-First Search",
    shortest: true,
    complexity: { time: "O(V + E)", space: "O(V)" },
    realWorld: "Finding the fewest connections between two people in a social network, or the fewest moves in a puzzle.",
    pseudocode: [
      "queue = [start]",
      "while queue is not empty",
      "  cell = queue.dequeue()",
      "  if cell == end: return path",
      "  enqueue unseen neighbours",
      "  (explores in expanding rings)",
      "return no path",
    ],
  },
  dfs: {
    key: "dfs",
    label: "DFS",
    full: "Depth-First Search",
    shortest: false,
    complexity: { time: "O(V + E)", space: "O(V)" },
    realWorld: "Solving mazes, detecting cycles, and exploring every option in a decision tree. It does NOT guarantee the shortest path.",
    pseudocode: [
      "stack = [start]",
      "while stack is not empty",
      "  cell = stack.pop()",
      "  if cell == end: return path",
      "  push unseen neighbours",
      "  (goes as deep as possible first)",
      "return no path",
    ],
  },
  dijkstra: {
    key: "dijkstra",
    label: "Dijkstra",
    full: "Dijkstra's Algorithm",
    shortest: true,
    complexity: { time: "O((V + E) log V)", space: "O(V)" },
    realWorld: "GPS and map routing. On this grid every step costs 1, so it explores like BFS; it shines when roads have different lengths.",
    pseudocode: [
      "dist[start] = 0",
      "while cells remain",
      "  cell = smallest dist",
      "  if cell == end: return path",
      "  for each neighbour",
      "    relax: dist = dist[cell] + 1",
      "return no path",
    ],
  },
  astar: {
    key: "astar",
    label: "A*",
    full: "A* Search",
    shortest: true,
    complexity: { time: "O(E) typical", space: "O(V)" },
    realWorld: "Game character movement and robot navigation. It uses a heuristic (distance estimate) to head toward the goal.",
    pseudocode: [
      "open = [start]",
      "while open is not empty",
      "  cell = smallest f = g + h",
      "  if cell == end: return path",
      "  for each neighbour",
      "    update g, push with f = g + h",
      "return no path",
    ],
  },
};