        import { useEffect, useState } from "react";
import { COUNTERS, measureTime } from "../../algorithms/sortCounters.js";
import { sortingMeta, inputTypes, generateArray } from "../../data/sortingMeta.js";

const TOTAL_TICKS = 110; // the slowest algorithm needs this many ticks to finish
const TICK_MS = 35;

const HINTS = {
  random: "Random data is the average case. Merge, Quick and Heap Sort should beat the three simple sorts by a wide margin.",
  sorted: "Already sorted: Bubble and Insertion Sort finish in one pass (O(n)), while Quick Sort with a last-element pivot hits its worst case.",
  reversed: "Reversed data is the worst case for Bubble and Insertion Sort, and for Quick Sort with a last-element pivot.",
  nearlySorted: "Nearly sorted data is where Insertion Sort shines, often beating the faster-sounding algorithms.",
  fewUnique: "Few unique values: Counting Sort only has a handful of distinct values to tally, so it needs no comparisons at all.",
};

export default function RaceView() {
  const [selected, setSelected] = useState(["bubble", "insertion", "merge", "quick"]);
  const [size, setSize] = useState(60);
  const [inputType, setInputType] = useState("random");
  const [sameData, setSameData] = useState(true);
  const [results, setResults] = useState(null);
  const [tick, setTick] = useState(0);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  const maxOps = results ? Math.max(...results.map((r) => r.ops), 1) : 1;
  const speed = maxOps / TOTAL_TICKS; // operations every algorithm performs per tick

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTick((t) => t + 1), TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && tick >= TOTAL_TICKS) setRunning(false);
  }, [tick, running]);

  function toggle(key) {
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  function startRace() {
    if (selected.length < 2) return setError("Pick at least 2 algorithms to race.");
    setError("");
    const shared = generateArray(size, inputType);
    const rows = selected.map((key) => {
      const data = sameData ? shared : generateArray(size, inputType);
      const { comparisons, swaps } = COUNTERS[key](data);
      return { key, label: sortingMeta[key].label, comparisons, swaps, ops: comparisons + swaps, ms: measureTime(COUNTERS[key], data) };
    });
    rows.forEach((r) => {
      r.rank = 1 + rows.filter((o) => o.ops < r.ops).length;
    });
    setResults(rows);
    setTick(0);
    setRunning(true);
  }

  function reset() {
    setRunning(false);
    setResults(null);
    setTick(0);
  }

  const progressOf = (r) => Math.min(1, (tick * speed) / Math.max(r.ops, 1));
  const finished = results && results.every((r) => progressOf(r) >= 1);
  const winner = finished ? results.reduce((a, b) => (b.ops < a.ops ? b : a)) : null;
  const slowest = finished ? results.reduce((a, b) => (b.ops > a.ops ? b : a)) : null;
  const medal = { 1: "bg-amber text-bg", 2: "bg-[#94A3B8] text-bg", 3: "bg-[#B45309] text-white" };

  return (
    <div className="space-y-4">
      <div className="bg-panel border border-border rounded-xl p-4 space-y-3">
        <div>
          <p className="text-[10px] font-bold tracking-wide text-muted mb-2">CHOOSE THE RACERS</p>
          <div className="flex flex-wrap gap-2">
            {Object.values(sortingMeta).map((m) => (
              <button
                key={m.key}
                onClick={() => toggle(m.key)}
                disabled={running}
                className={
                  "px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors disabled:opacity-50 " +
                  (selected.includes(m.key) ? "bg-indigo border-indigo text-white" : "bg-panel2 border-border text-muted hover:text-white")
                }
              >
                {selected.includes(m.key) ? "✓ " : ""}
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-muted">
            Array size {size}
            <input type="range" min="10" max="300" step="10" value={size} onChange={(e) => setSize(Number(e.target.value))} disabled={running} className="accent-indigo" />
          </label>
          <select
            value={inputType}
            onChange={(e) => setInputType(e.target.value)}
            disabled={running}
            className="bg-panel2 border border-border rounded-lg text-xs px-2 py-1.5 text-slate-200"
          >
            {inputTypes.map((t) => (
              <option key={t.id} value={t.id}>
                Input: {t.label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input type="checkbox" checked={sameData} onChange={(e) => setSameData(e.target.checked)} disabled={running} className="accent-indigo" />
            Same data for every algorithm
          </label>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={startRace} disabled={running} className="px-5 py-2 rounded-lg bg-green text-white text-xs font-bold disabled:opacity-40">
              🏁 START RACE
            </button>
            <button onClick={reset} disabled={running || !results} className="px-3 py-2 rounded-lg bg-panel2 border border-border text-xs font-bold disabled:opacity-40">
              Reset
            </button>
          </div>
        </div>
        {error && <p className="text-xs text-red">{error}</p>}
        {!sameData && (
          <p className="text-xs text-amber">
            Each algorithm now gets its own random array, so part of any difference comes from luck of the data rather than the algorithm. That is why a fair comparison uses the same input.
          </p>
        )}
      </div>

      <div className="bg-panel border border-border rounded-xl p-4">
        {!results ? (
          <p className="text-sm text-muted text-center py-12">
            Pick at least two algorithms and press <b className="text-white">START RACE</b>.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-[130px_1fr_84px_104px_96px_84px] gap-3 text-[10px] font-bold text-muted tracking-wide pb-2 border-b border-border">
              <span>ALGORITHM</span>
              <span>PROGRESS</span>
              <span className="text-right">COMPARES</span>
              <span className="text-right">SWAPS/WRITES</span>
              <span className="text-right">OPERATIONS</span>
              <span className="text-right">TIME</span>
            </div>
            {results.map((r) => {
              const p = progressOf(r);
              const done = p >= 1;
              return (
                <div key={r.key} className="grid grid-cols-[130px_1fr_84px_104px_96px_84px] gap-3 items-center py-2.5 border-b border-border/50 text-xs">
                  <span className="font-semibold text-white">{r.label}</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-3 rounded-full bg-panel2 overflow-hidden">
                      <div className={"h-full rounded-full " + (done ? "bg-green" : "bg-indigo")} style={{ width: `${p * 100}%` }} />
                    </div>
                    <span className="w-9 flex justify-end">
                      {done ? (
                        <span className={"px-1.5 py-0.5 rounded-full text-[10px] font-bold " + (medal[r.rank] || "bg-panel2 text-muted")}>#{r.rank}</span>
                      ) : (
                        <span className="text-muted">{Math.round(p * 100)}%</span>
                      )}
                    </span>
                  </div>
                  <span className="text-right text-slate-200">{Math.round(p * r.comparisons).toLocaleString()}</span>
                  <span className="text-right text-slate-200">{Math.round(p * r.swaps).toLocaleString()}</span>
                  <span className="text-right text-amber font-semibold">{Math.round(p * r.ops).toLocaleString()}</span>
                  <span className={"text-right " + (done ? "text-green font-semibold" : "text-muted")}>{done ? r.ms.toFixed(3) + " ms" : "…"}</span>
                </div>
              );
            })}
          </>
        )}
      </div>

      {finished && (
        <div className="bg-green/10 border border-green/40 rounded-xl p-4 text-sm space-y-2">
          <p className="text-green font-bold">
            🏆 {winner.label} won with {winner.ops.toLocaleString()} operations.
          </p>
          {slowest.ops > winner.ops && (
            <p className="text-slate-200">
              {slowest.label} needed {slowest.ops.toLocaleString()} operations, about {(slowest.ops / Math.max(winner.ops, 1)).toFixed(1)}× more work.
            </p>
          )}
          <p className="text-muted text-xs">
            <b>{inputTypes.find((t) => t.id === inputType).label} data:</b> {HINTS[inputType]}
          </p>
        </div>
      )}

      <p className="text-xs text-muted px-1">
        <b>How the race works:</b> every algorithm performs the same number of operations per tick, so whoever needs fewer operations finishes first. Operations = comparisons + swaps (or writes). Ranking uses operation counts because they are exact and repeatable; the time column is an average over many runs and varies slightly between machines.
      </p>
    </div>
  );
}   