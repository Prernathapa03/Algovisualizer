import { useEffect, useRef } from "react";
import { key } from "../algorithms/pathfinding.js";

/**
 * Draws the grid. It knows nothing about which algorithm ran: it is handed
 * visitedAt / pathAt lookup tables and the current step number, and colours
 * each cell accordingly. Mouse handling lets the user draw walls and drag the
 * start / end markers.
 */
export default function PathGrid({
  rows,
  cols,
  walls,
  start,
  end,
  visitedAt,
  pathAt,
  stepIndex,
  currentCell,
  editable,
  onToggleWall,
  onMoveStart,
  onMoveEnd,
}) {
  // what the current drag is doing: null | "start" | "end" | "draw" | "erase"
  const dragMode = useRef(null);

  useEffect(() => {
    const stop = () => (dragMode.current = null);
    window.addEventListener("mouseup", stop);
    return () => window.removeEventListener("mouseup", stop);
  }, []);

  function handleDown(r, c) {
    if (!editable) return;
    if (r === start[0] && c === start[1]) dragMode.current = "start";
    else if (r === end[0] && c === end[1]) dragMode.current = "end";
    else {
      const isWall = walls.has(key(r, c));
      dragMode.current = isWall ? "erase" : "draw";
      onToggleWall(r, c, !isWall);
    }
  }

  function handleEnter(r, c) {
    const mode = dragMode.current;
    if (!mode || !editable) return;
    if (mode === "start") {
      if (!(r === end[0] && c === end[1])) onMoveStart(r, c);
    } else if (mode === "end") {
      if (!(r === start[0] && c === start[1])) onMoveEnd(r, c);
    } else if (mode === "draw") {
      if (!(r === start[0] && c === start[1]) && !(r === end[0] && c === end[1])) onToggleWall(r, c, true);
    } else if (mode === "erase") {
      onToggleWall(r, c, false);
    }
  }

  function colorFor(r, c) {
    const k = key(r, c);
    if (r === start[0] && c === start[1]) return "bg-green";
    if (r === end[0] && c === end[1]) return "bg-red";
    if (walls.has(k)) return "bg-[#56657F]";
    const p = pathAt.get(k);
    if (p !== undefined && p <= stepIndex) return "bg-amber";
    if (currentCell && currentCell[0] === r && currentCell[1] === c) return "bg-cyan";
    const v = visitedAt.get(k);
    if (v !== undefined && v <= stepIndex) return "bg-[#2F5AA8]";
    return "bg-panel2";
  }

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isMarker = (r === start[0] && c === start[1]) || (r === end[0] && c === end[1]);
      cells.push(
        <div
          key={r + "-" + c}
          onMouseDown={() => handleDown(r, c)}
          onMouseEnter={() => handleEnter(r, c)}
          className={
            "aspect-square rounded-[3px] transition-colors duration-100 " +
            colorFor(r, c) +
            (isMarker ? " ring-2 ring-white/80" : "") +
            (editable ? " cursor-pointer" : "")
          }
        />
      );
    }
  }

  return (
    <div
      className="bg-panel border border-border rounded-xl p-3 select-none"
      style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: "2px" }}
    >
      {cells}
    </div>
  );
}