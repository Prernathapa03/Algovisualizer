import { useEffect, useMemo, useRef, useState } from "react";
import { bfs, dfs, dijkstra, aStar, runPathfinding, key } from "../algorithms/pathfinding.js";
import { pathfindingMeta, GRID_ROWS, GRID_COLS, DEFAULT_START, DEFAULT_END } from "../data/pathfindingMeta.js";
import PathGrid from "../components/PathGrid.jsx";
import PseudocodePanel from "../components/PseudocodePanel.jsx";
import StepExplainer from "../components/StepExplainer.jsx";

const ALGORITHMS = { bfs, dfs, dijkstra, astar: aStar };

/* A hand-made starter maze so the first screen is already interesting. */
function starterWalls() {
  const w = new Set();
  for (let r = 2; r <= 11; r++) w.add(key(r, 13));
  for (let r = 4; r <= 14; r++) w.add(key(r, 18));
  for (let c = 8; c <= 13; c++) w.add(key(11, c));
  return w;
}

export default function GraphLab() {
  const [algoKey, setAlgoKey] = useState("astar");
  const [walls, setWalls] = useState(starterWalls);
  const [start, setStart] = useState(DEFAULT_START);
  const [end, setEnd] = useState(DEFAULT_END);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(7);
  const timerRef = useRef(null);

  const grid = useMemo(() => ({ rows: GRID_ROWS, cols: GRID_COLS, walls }), [walls]);

  // Full event trace for the selected algorithm on the current grid.
  const { trace, timeMs } = useMemo(() => {
    const t0 = performance.now();
    const result = runPathfinding(ALGORITHMS[algoKey], grid, start, end);
    return { trace: result, timeMs: performance.now() - t0 };
  }, [algoKey, grid, start, end]);

  // Lookup tables so each cell can ask "when was I visited / added to the path?"
  const { visitedAt, pathAt, noPath, visitedTotal, pathLength } = useMemo(() => {
    const v = new Map();
    const p = new Map();
    let np = false;
    let total = 0;
    let len = null;
    trace.forEach((ev, i) => {
      if (ev.type === "visit") v.set(key(ev.r, ev.c), i);
      if (ev.type === "path") {
        p.set(key(ev.r, ev.c), i);
        len = ev.length;
      }
      if (ev.type === "nopath") np = true;
      if (ev.visited !== undefined) total = ev.visited;
    });
    return { visitedAt: v, pathAt: p, noPath: np, visitedTotal: total, pathLength: len };
  }, [trace]);

  // Compare all four algorithms on the same grid (instant, no animation).
  const comparison = useMemo(() => {
    return Object.values(pathfindingMeta).map((m) => {
      const t0 = performance.now();
      const events = runPathfinding(ALGORITHMS[m.key], grid, start, end);
      const ms = performance.now() - t0;
      const last = events[events.length - 1];
      return {
        key: m.key,
        label: m.full,
        shortest: m.shortest,
        visited: last.visited ?? 0,
        length: last.type === "path" ? last.length : null,
        ms,
      };
    });
  }, [grid, start, end]);

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [trace]);

  useEffect(() => {
    if (!playing) return;
    const delay = Math.max(4, 120 - speed * 11);
    timerRef.current = setInterval(() => {
      setStepIndex((i) => {
        if (i >= trace.length - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, delay);
    return () => clearInterval(timerRef.current);
  }, [playing, speed, trace]);

  const current = trace[Math.min(stepIndex, trace.length - 1)];
  const meta = pathfindingMeta[algoKey];
  const atEnd = stepIndex >= trace.length - 1;
  const currentCell = current.type === "visit" ? [current.r, current.c] : null;
  const exploredNow = current.visited ?? 0;

  function toggleWall(r, c, makeWall) {
    setWalls((prev) => {
      const next = new Set(prev);
      if (makeWall) next.add(key(r, c));
      else next.delete(key(r, c));
      return next;
    });
  }

  function moveMarker(setter, r, c) {
    setter([r, c]);
    setWalls((prev) => {
      if (!prev.has(key(r, c))) return prev;
      const next = new Set(prev);
      next.delete(key(r, c));
      return next;
    });
  }

  function randomWalls() {
    const next = new Set();
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const isMarker = (r === start[0] && c === start[1]) || (r === end[0] && c === end[1]);
        if (!isMarker && Math.random() < 0.26) next.add(key(r, c));
      }
    }
    setWalls(next);
  }

  function resetAll() {
    setWalls(starterWalls());
    setStart(DEFAULT_START);
    setEnd(DEFAULT_END);
  }

  return (
    <div className="fade-in space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => window.history.back()} className="text-xs text-muted hover:text-white mr-2">
          ← Dashboard
        </button>
        <h1 className="text-lg font-bold text-white mr-2">Graph &amp; Pathfinding Lab</h1>
        {Object.values(pathfindingMeta).map((m) => (
          <button
            key={m.key}
            onClick={() => setAlgoKey(m.key)}
            disabled={playing}
            className={
              "px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors disabled:opacity-50 " +
              (m.key === algoKey
                ? "bg-indigo border-indigo text-white"
                : "bg-panel2 border-border text-muted hover:text-white")
            }
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
        <div className="space-y-3">
          <PathGrid
            rows={GRID_ROWS}
            cols={GRID_COLS}
            walls={walls}
            start={start}
            end={end}
            visitedAt={visitedAt}
            pathAt={pathAt}
            stepIndex={stepIndex}
            currentCell={currentCell}
            editable={!playing}
            onToggleWall={toggleWall}
            onMoveStart={(r, c) => moveMarker(setStart, r, c)}
            onMoveEnd={(r, c) => moveMarker(setEnd, r, c)}
          />
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted px-1">
            <LegendDot color="bg-green" label="Start" />
            <LegendDot color="bg-red" label="End" />
            <LegendDot color="bg-[#56657F]" label="Wall" />
            <LegendDot color="bg-[#2F5AA8]" label="Visited" />
            <LegendDot color="bg-cyan" label="Exploring now" />
            <LegendDot color="bg-amber" label="Shortest path" />
            <span className="ml-auto italic">Click or drag to draw walls · drag the green / red dots to move them</span>
          </div>
          {atEnd && (
            <div
              className={
                "rounded-xl p-3 text-sm font-semibold border " +
                (noPath ? "bg-red/10 border-red/40 text-red" : "bg-green/10 border-green/40 text-green")
              }
            >
              {noPath
                ? "✗ No path exists. The walls completely block the way to the end."
                : `✓ Path found: ${pathLength} steps, after exploring ${visitedTotal} cells.` +
                  (meta.shortest ? "" : " (DFS does not guarantee this is the shortest path.)")}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <PseudocodePanel lines={meta.pseudocode} activeLine={current.line} />
          <StepExplainer stepIndex={stepIndex} totalSteps={trace.length - 1} message={current.message} />
          <div className="grid grid-cols-3 gap-2">
            <Stat value={exploredNow} label="Cells visited" color="text-cyan" />
            <Stat value={atEnd && !noPath ? pathLength : "–"} label="Path length" color="text-amber" />
            <Stat value={timeMs.toFixed(2) + " ms"} label="Time" color="text-green" />
          </div>
          <div className="bg-panel border border-border rounded-xl p-2 text-center text-xs text-muted">
            {meta.full} &nbsp;·&nbsp; Time {meta.complexity.time} &nbsp;·&nbsp; Space {meta.complexity.space}
          </div>
        </div>
      </div>

      <div className="bg-panel border border-border rounded-xl p-3 flex flex-wrap items-center gap-3">
        {!playing ? (
          <button
            onClick={() => setPlaying(true)}
            disabled={atEnd}
            className="px-4 py-1.5 rounded-lg bg-green text-white text-xs font-bold disabled:opacity-40"
          >
            ▶ Find Path
          </button>
        ) : (
          <button onClick={() => setPlaying(false)} className="px-4 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold">
            ❚❚ Pause
          </button>
        )}
        <button
          onClick={() => setStepIndex((i) => Math.min(i + 1, trace.length - 1))}
          disabled={playing || atEnd}
          className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold disabled:opacity-40"
        >
          Step
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setStepIndex(trace.length - 1);
          }}
          disabled={playing || atEnd}
          className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold disabled:opacity-40"
        >
          Skip to result
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setStepIndex(0);
          }}
          className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold"
        >
          Reset
        </button>

        <label className="flex items-center gap-2 text-xs text-muted">
          Speed
          <input
            type="range"
            min="1"
            max="10"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="accent-indigo"
            disabled={playing}
          />
        </label>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setWalls(new Set())}
            disabled={playing}
            className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold disabled:opacity-40"
          >
            Clear walls
          </button>
          <button
            onClick={randomWalls}
            disabled={playing}
            className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold disabled:opacity-40"
          >
            Random walls
          </button>
          <button
            onClick={resetAll}
            disabled={playing}
            className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold disabled:opacity-40"
          >
            Reset maze
          </button>
        </div>
      </div>

      <div className="bg-panel border border-border rounded-xl p-4">
        <h2 className="text-sm font-bold text-white mb-1">Compare all four on this exact maze</h2>
        <p className="text-xs text-muted mb-3">
          Same walls, same start and end. Draw different walls above and this table updates instantly.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-muted text-left border-b border-border">
                <th className="py-2 pr-4 font-semibold">Algorithm</th>
                <th className="py-2 pr-4 font-semibold">Cells visited</th>
                <th className="py-2 pr-4 font-semibold">Path length</th>
                <th className="py-2 pr-4 font-semibold">Shortest guaranteed?</th>
                <th className="py-2 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => {
                const fewest = Math.min(...comparison.filter((r) => r.shortest).map((r) => r.visited));
                return (
                  <tr key={row.key} className={"border-b border-border/50 " + (row.key === algoKey ? "bg-panel2" : "")}>
                    <td className="py-2 pr-4 text-white font-semibold">{row.label}</td>
                    <td className="py-2 pr-4">
                      <span className={row.shortest && row.visited === fewest ? "text-green font-bold" : "text-slate-200"}>{row.visited}</span>
                    </td>
                    <td className="py-2 pr-4 text-slate-200">{row.length ?? "No path"}</td>
                    <td className="py-2 pr-4 text-slate-200">{row.shortest ? "Yes" : "No"}</td>
                    <td className="py-2 text-slate-200">{row.ms.toFixed(2)} ms</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted mt-3">Green = fewest cells explored among the algorithms that guarantee the shortest path.</p>
      </div>

      <p className="text-xs text-muted px-1">
        <b>Real-world use:</b> {meta.realWorld}
      </p>
    </div>
  );
}

function Stat({ value, label, color }) {
  return (
    <div className="bg-panel2 border border-border rounded-lg p-2 text-center">
      <p className={"font-bold text-base " + color}>{value}</p>
      <p className="text-[10px] text-muted mt-0.5">{label}</p>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={"w-2.5 h-2.5 rounded-sm " + color} />
      {label}
    </span>
  );
}