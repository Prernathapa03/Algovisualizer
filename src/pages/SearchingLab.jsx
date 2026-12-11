import { useEffect, useMemo, useRef, useState } from "react";
import { linearSearch, binarySearch, jumpSearch, traceOf } from "../algorithms/searching.js";
import { searchingMeta, generateSearchArray } from "../data/searchingMeta.js";
import SearchBars from "../components/SearchBars.jsx";
import PseudocodePanel from "../components/PseudocodePanel.jsx";
import StepExplainer from "../components/StepExplainer.jsx";

const ALGORITHMS = {
  linear: linearSearch,
  binary: binarySearch,
  jump: jumpSearch,
};

export default function SearchingLab() {
  const [algoKey, setAlgoKey] = useState("binary");
  const [size, setSize] = useState(20);
  const [array, setArray] = useState(() => generateSearchArray(20));
  const [target, setTarget] = useState(() => array[Math.floor(array.length / 2)]);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(5);
  const timerRef = useRef(null);

  useEffect(() => {
    const next = generateSearchArray(size);
    setArray(next);
    setTarget(next[Math.floor(next.length / 2)]);
    setStepIndex(0);
    setPlaying(false);
  }, [size]);

  const { trace, timeMs } = useMemo(() => {
    const fn = ALGORITHMS[algoKey];
    const t0 = performance.now();
    const result = traceOf(fn, array, target);
    const t1 = performance.now();
    return { trace: result, timeMs: t1 - t0 };
  }, [algoKey, array, target]);

  useEffect(() => setStepIndex(0), [trace]);

  useEffect(() => {
    if (!playing) return;
    const delay = 750 - speed * 60;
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

  const current = trace[stepIndex] ?? trace[trace.length - 1];
  const meta = searchingMeta[algoKey];
  const atEnd = stepIndex >= trace.length - 1;

  function handleNewArray() {
    const next = generateSearchArray(size);
    setArray(next);
    setTarget(next[Math.floor(next.length / 2)]);
  }

  function handleRandomTarget() {
    setTarget(array[Math.floor(Math.random() * array.length)]);
  }

  function handleMissingTarget() {
    setTarget(Math.max(...array) + Math.floor(Math.random() * 20) + 1);
  }

  return (
    <div className="fade-in space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => window.history.back()} className="text-xs text-muted hover:text-white mr-2">
          ← Dashboard
        </button>
        <h1 className="text-lg font-bold text-white mr-2">Searching Lab</h1>
        {Object.values(searchingMeta).map((m) => (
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

      {meta.requiresSorted && (
        <p className="text-xs text-cyan bg-cyan/10 border border-cyan/30 rounded-lg px-3 py-1.5 inline-block">
          {meta.label} requires sorted data — the array below is always kept sorted.
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
        <div className="space-y-4">
          <SearchBars
            array={current.array}
            low={current.low}
            high={current.high}
            mid={current.mid}
            current={current.current}
            found={current.found}
          />
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted px-1">
            <LegendDot color="bg-indigo" label="In search range" />
            <LegendDot color="bg-panel2" label="Eliminated" />
            <LegendDot color="bg-amber" label="Comparing" />
            <LegendDot color="bg-green" label="Found" />
          </div>
          {current.done && (
            <div
              className={
                "rounded-xl p-3 text-sm font-semibold border " +
                (current.found ? "bg-green/10 border-green/40 text-green" : "bg-red/10 border-red/40 text-red")
              }
            >
              {current.found ? `✓ ${target} found in the array.` : `✗ ${target} is not in the array.`}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <PseudocodePanel lines={meta.pseudocode} activeLine={current.line} />
          <StepExplainer stepIndex={stepIndex} totalSteps={trace.length - 1} message={current.message} />
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-panel2 border border-border rounded-lg p-2 text-center">
              <p className="font-bold text-base text-amber">{current.comparisons}</p>
              <p className="text-[10px] text-muted mt-0.5">Comparisons</p>
            </div>
            <div className="bg-panel2 border border-border rounded-lg p-2 text-center">
              <p className="font-bold text-base text-green">{timeMs.toFixed(3)} ms</p>
              <p className="text-[10px] text-muted mt-0.5">Time</p>
            </div>
          </div>
          <div className="bg-panel border border-border rounded-xl p-2 text-center text-xs text-muted">
            Avg {meta.complexity.average} &nbsp;·&nbsp; Worst {meta.complexity.worst} &nbsp;·&nbsp; Space {meta.complexity.space}
          </div>
        </div>
      </div>

      <div className="bg-panel border border-border rounded-xl p-3 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          {!playing ? (
            <button
              onClick={() => setPlaying(true)}
              disabled={atEnd}
              className="px-4 py-1.5 rounded-lg bg-green text-white text-xs font-bold disabled:opacity-40"
            >
              ▶ Play
            </button>
          ) : (
            <button
              onClick={() => setPlaying(false)}
              className="px-4 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold"
            >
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
              setStepIndex(0);
            }}
            className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold"
          >
            Reset
          </button>
          <button onClick={handleNewArray} className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold">
            🔀 New Array
          </button>
        </div>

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

        <label className="flex items-center gap-2 text-xs text-muted">
          Size {size}
          <input
            type="range"
            min="8"
            max="40"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="accent-indigo"
            disabled={playing}
          />
        </label>

        <div className="ml-auto flex items-center gap-2">
          <label className="text-xs text-muted">Target:</label>
          <input
            type="number"
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            disabled={playing}
            className="w-20 bg-panel2 border border-border rounded-lg text-xs px-2 py-1.5 text-slate-200"
          />
          <button
            onClick={handleRandomTarget}
            disabled={playing}
            className="px-2 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold disabled:opacity-40"
          >
            Random (in array)
          </button>
          <button
            onClick={handleMissingTarget}
            disabled={playing}
            className="px-2 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold disabled:opacity-40"
          >
            Missing value
          </button>
        </div>
      </div>

      <p className="text-xs text-muted px-1">
        <b>Real-world use:</b> {meta.realWorld}
      </p>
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