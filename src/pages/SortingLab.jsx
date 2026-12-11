import { useEffect, useMemo, useRef, useState } from "react";
import {
  bubbleSort,
  selectionSort,
  insertionSort,
  mergeSort,
  quickSort,
  heapSort,
  countingSort,
  traceOf,
} from "../algorithms/sorting.js";
import { sortingMeta, generateArray } from "../data/sortingMeta.js";
import BarsCanvas from "../components/BarsCanvas.jsx";
import PseudocodePanel from "../components/PseudocodePanel.jsx";
import StepExplainer from "../components/StepExplainer.jsx";
import StatsPanel from "../components/StatsPanel.jsx";
import ControlsBar from "../components/ControlsBar.jsx";

const ALGORITHMS = {
  bubble: bubbleSort,
  selection: selectionSort,
  insertion: insertionSort,
  merge: mergeSort,
  quick: quickSort,
  heap: heapSort,
  counting: countingSort,
};

export default function SortingLab() {
  const [algoKey, setAlgoKey] = useState("quick");
  const [size, setSize] = useState(30);
  const [inputType, setInputType] = useState("random");
  const [baseArray, setBaseArray] = useState(() => generateArray(30, "random"));
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(6);
  const [customText, setCustomText] = useState("");
  const [customError, setCustomError] = useState("");
  const timerRef = useRef(null);

  useEffect(() => {
    setBaseArray(generateArray(size, inputType));
    setStepIndex(0);
    setPlaying(false);
  }, [size, inputType]);

  const { trace, timeMs } = useMemo(() => {
    const fn = ALGORITHMS[algoKey];
    const t0 = performance.now();
    const result = traceOf(fn, baseArray);
    const t1 = performance.now();
    return { trace: result, timeMs: t1 - t0 };
  }, [algoKey, baseArray]);

  useEffect(() => setStepIndex(0), [trace]);

  useEffect(() => {
    if (!playing) return;
    const delay = 550 - speed * 50;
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
  const meta = sortingMeta[algoKey];
  const atEnd = stepIndex >= trace.length - 1;

  function handleShuffle() {
    setBaseArray(generateArray(size, inputType));
  }

  function handleUseCustom() {
    const nums = customText
      .split(/[,\s]+/)
      .filter((tok) => tok.trim() !== "")
      .map(Number);

    if (nums.length < 2) {
      setCustomError("Enter at least 2 numbers, separated by commas.");
      return;
    }
    if (nums.some((n) => Number.isNaN(n) || n <= 0)) {
      setCustomError("Only positive numbers are allowed (e.g. 42, 17, 5, 90).");
      return;
    }
    if (nums.length > 80) {
      setCustomError("Please enter 80 numbers or fewer.");
      return;
    }
    setCustomError("");
    setBaseArray(nums);
    setStepIndex(0);
    setPlaying(false);
  }

  return (
    <div className="fade-in space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => window.history.back()} className="text-xs text-muted hover:text-white mr-2">
          ← Dashboard
        </button>
        <h1 className="text-lg font-bold text-white mr-2">Sorting Lab</h1>
        {Object.values(sortingMeta).map((m) => (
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
        <div className="space-y-4">
          <BarsCanvas
            array={current.array}
            comparing={current.comparing}
            swapping={current.swapping}
            pivot={current.pivot}
            sortedIdx={current.sortedIdx}
          />
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted px-1">
            <LegendDot color="bg-indigo" label="Unsorted" />
            <LegendDot color="bg-amber" label="Comparing" />
            <LegendDot color="bg-red" label="Swapping" />
            <LegendDot color="bg-violet" label="Pivot" />
            <LegendDot color="bg-green" label="Sorted" />
            {current.array.length > 25 && (
              <span className="ml-auto italic">Hover a bar to see its value (hidden above 25 bars)</span>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <PseudocodePanel lines={meta.pseudocode} activeLine={current.line} />
          <StepExplainer stepIndex={stepIndex} totalSteps={trace.length - 1} message={current.message} />
          <StatsPanel comparisons={current.comparisons} swaps={current.swaps} timeMs={timeMs} complexity={meta.complexity} />
        </div>
      </div>

      <ControlsBar
        playing={playing}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onStep={() => setStepIndex((i) => Math.min(i + 1, trace.length - 1))}
        onReset={() => {
          setPlaying(false);
          setStepIndex(0);
        }}
        speed={speed}
        setSpeed={setSpeed}
        size={size}
        setSize={setSize}
        inputType={inputType}
        setInputType={setInputType}
        onShuffle={handleShuffle}
        atEnd={atEnd}
      />

      <div className="bg-panel border border-border rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs text-muted whitespace-nowrap">Custom array:</label>
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="e.g. 42, 17, 5, 90, 23"
            disabled={playing}
            className="flex-1 min-w-[220px] bg-panel2 border border-border rounded-lg text-xs px-3 py-1.5 text-slate-200 placeholder:text-muted/60"
          />
          <button
            onClick={handleUseCustom}
            disabled={playing}
            className="px-3 py-1.5 rounded-lg bg-indigo text-white text-xs font-bold disabled:opacity-40"
          >
            Use This Array
          </button>
        </div>
        {customError && <p className="text-xs text-red mt-2">{customError}</p>}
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