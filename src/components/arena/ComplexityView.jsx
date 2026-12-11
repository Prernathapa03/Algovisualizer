            import { useMemo, useState } from "react";
import { COUNTERS } from "../../algorithms/sortCounters.js";
import { sortingMeta, generateArray } from "../../data/sortingMeta.js";

const SIZES = Array.from({ length: 15 }, (_, i) => (i + 1) * 10); // 10, 20 ... 150
const TRIALS = 5;
const COLORS = ["#6366F1", "#F59E0B", "#22C55E", "#EF4444", "#38BDF8", "#8B5CF6", "#EC4899"];

const CLASS_OF = { bubble: "n2", selection: "n2", insertion: "n2", merge: "nlogn", quick: "nlogn", heap: "nlogn", counting: "n" };
const CLASS_LABEL = { n2: "n²", nlogn: "n log n", n: "n" };
const THEORY = {
  n2: (n) => n * n,
  nlogn: (n) => n * Math.log2(n),
  n: (n) => n,
};

const INPUTS = [
  { id: "random", label: "Random" },
  { id: "sorted", label: "Sorted" },
  { id: "reversed", label: "Reversed" },
  { id: "nearlySorted", label: "Nearly Sorted" },
];

/** Slope of ln(ops) against ln(n). A slope of 2 means the work grows like n². */
function growthExponent(ns, ys) {
  const xs = ns.map(Math.log);
  const ls = ys.map((y) => Math.log(Math.max(y, 1)));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ls.reduce((a, b) => a + b, 0) / ls.length;
  let num = 0, den = 0;
  xs.forEach((x, i) => {
    num += (x - mx) * (ls[i] - my);
    den += (x - mx) ** 2;
  });
  return num / den;
}

function classify(exp) {
  if (exp >= 1.6) return "n2";
  if (exp >= 1.1) return "nlogn";
  return "n";
}

export default function ComplexityView() {
  const [selected, setSelected] = useState(["bubble", "merge"]);
  const [inputType, setInputType] = useState("random");
  const [runId, setRunId] = useState(0);

  // Runs every selected algorithm at every size, several times, and averages the operation counts.
  const series = useMemo(() => {
    void runId; // changing runId re-runs the experiment on fresh random data
    return selected.map((key) => {
      const ys = SIZES.map((n) => {
        let total = 0;
        for (let t = 0; t < TRIALS; t++) {
          const { comparisons, swaps } = COUNTERS[key](generateArray(n, inputType));
          total += comparisons + swaps;
        }
        return total / TRIALS;
      });
      const cls = CLASS_OF[key];
      const f = SIZES.map((n) => THEORY[cls](n));
      const k = ys.reduce((a, y, i) => a + y * f[i], 0) / f.reduce((a, v) => a + v * v, 0); // best-fit constant
      const exponent = growthExponent(SIZES, ys);
      return { key, ys, cls, k, exponent, observed: classify(exponent) };
    });
  }, [selected, inputType, runId]);

  function toggle(key) {
    setSelected((prev) => (prev.includes(key) ? (prev.length > 1 ? prev.filter((k) => k !== key) : prev) : [...prev, key]));
  }

  // chart geometry
  const W = 720, H = 360, L = 62, Rr = 20, T = 20, B = 46;
  const yMax = Math.max(1, ...series.flatMap((s) => [...s.ys, ...SIZES.map((n) => s.k * THEORY[s.cls](n))]));
  const niceMax = (() => {
    const mag = Math.pow(10, Math.floor(Math.log10(yMax)));
    return Math.ceil(yMax / mag) * mag;
  })();
  const X = (n) => L + ((n - SIZES[0]) / (SIZES[SIZES.length - 1] - SIZES[0])) * (W - L - Rr);
  const Y = (v) => H - B - (v / niceMax) * (H - T - B);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * niceMax);

  return (
    <div className="space-y-4">
      <div className="bg-panel border border-border rounded-xl p-4 space-y-3">
        <div>
          <p className="text-[10px] font-bold tracking-wide text-muted mb-2">ALGORITHMS TO MEASURE (click to add or remove)</p>
          <div className="flex flex-wrap gap-2">
            {Object.values(sortingMeta).map((m, i) => {
              const on = selected.includes(m.key);
              return (
                <button
                  key={m.key}
                  onClick={() => toggle(m.key)}
                  className={"px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors " + (on ? "text-white" : "bg-panel2 border-border text-muted hover:text-white")}
                  style={on ? { background: COLORS[i] + "33", borderColor: COLORS[i] } : undefined}
                >
                  {on ? "● " : ""}
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select value={inputType} onChange={(e) => setInputType(e.target.value)} className="bg-panel2 border border-border rounded-lg text-xs px-2 py-1.5 text-slate-200">
            {INPUTS.map((t) => (
              <option key={t.id} value={t.id}>
                Input: {t.label}
              </option>
            ))}
          </select>
          <button onClick={() => setRunId((r) => r + 1)} className="px-3 py-1.5 rounded-lg bg-indigo text-white text-xs font-bold">
            ↻ Re-run experiment
          </button>
          <span className="text-xs text-muted">
            Sizes n = {SIZES[0]} to {SIZES[SIZES.length - 1]}, averaged over {TRIALS} random arrays each.
          </span>
        </div>
      </div>

      <div className="bg-panel border border-border rounded-xl p-4 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[560px]" role="img" aria-label="Operations versus input size">
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={L} x2={W - Rr} y1={Y(v)} y2={Y(v)} stroke="#1C2A47" strokeWidth="1" />
              <text x={L - 8} y={Y(v) + 4} textAnchor="end" fontSize="11" fill="#8FA0BD">
                {Math.round(v).toLocaleString()}
              </text>
            </g>
          ))}
          {SIZES.filter((_, i) => i % 2 === 1).map((n) => (
            <text key={n} x={X(n)} y={H - B + 18} textAnchor="middle" fontSize="11" fill="#8FA0BD">
              {n}
            </text>
          ))}
          <line x1={L} x2={L} y1={T} y2={H - B} stroke="#8FA0BD" strokeWidth="1" />
          <line x1={L} x2={W - Rr} y1={H - B} y2={H - B} stroke="#8FA0BD" strokeWidth="1" />
          <text x={(L + W - Rr) / 2} y={H - 8} textAnchor="middle" fontSize="12" fill="#8FA0BD">
            Input size (n)
          </text>
          <text x={14} y={(T + H - B) / 2} textAnchor="middle" fontSize="12" fill="#8FA0BD" transform={`rotate(-90 14 ${(T + H - B) / 2})`}>
            Operations (comparisons + swaps)
          </text>

          {series.map((s) => {
            const color = COLORS[Object.keys(sortingMeta).indexOf(s.key)];
            const theory = SIZES.map((n) => `${X(n)},${Y(s.k * THEORY[s.cls](n))}`).join(" ");
            const measured = SIZES.map((n, i) => `${X(n)},${Y(s.ys[i])}`).join(" ");
            return (
              <g key={s.key}>
                <polyline points={theory} fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="5 4" opacity="0.7" />
                <polyline points={measured} fill="none" stroke={color} strokeWidth="1.5" opacity="0.5" />
                {SIZES.map((n, i) => (
                  <circle key={n} cx={X(n)} cy={Y(s.ys[i])} r="3.5" fill={color} stroke="#0B1220" strokeWidth="1" />
                ))}
              </g>
            );
          })}
        </svg>
        <p className="text-[11px] text-muted mt-1">Dots = measured by running the algorithm. Dashed line = the textbook curve (average / worst case), scaled to fit.</p>
      </div>

      <div className="bg-panel border border-border rounded-xl p-4">
        <h2 className="text-sm font-bold text-white mb-3">Theoretical vs observed growth</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-muted text-left border-b border-border">
                <th className="py-2 pr-4 font-semibold">Algorithm</th>
                <th className="py-2 pr-4 font-semibold">Theory</th>
                <th className="py-2 pr-4 font-semibold">Measured growth exponent</th>
                <th className="py-2 pr-4 font-semibold">Observed</th>
                <th className="py-2 font-semibold">Result</th>
              </tr>
            </thead>
            <tbody>
              {series.map((s) => {
                const matches = s.observed === s.cls;
                const color = COLORS[Object.keys(sortingMeta).indexOf(s.key)];
                return (
                  <tr key={s.key} className="border-b border-border/50">
                    <td className="py-2 pr-4 font-semibold text-white">
                      <span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ background: color }} />
                      {sortingMeta[s.key].label}
                    </td>
                    <td className="py-2 pr-4 text-slate-200">{CLASS_LABEL[s.cls]}</td>
                    <td className="py-2 pr-4 text-amber font-semibold">{s.exponent.toFixed(2)}</td>
                    <td className="py-2 pr-4 text-slate-200">≈ {CLASS_LABEL[s.observed]}</td>
                    <td className={"py-2 " + (matches ? "text-green font-semibold" : "text-amber")}>
                      {matches ? "✓ matches theory" : "differs: this input triggers a different case"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted mt-3 leading-relaxed">
          <b>How to read the exponent:</b> if doubling n multiplies the work by 2<sup>e</sup>, the exponent is e. About 2 means n², about 1.2 to 1.4 means n log n, and 1 means linear.
          Try <b>Sorted</b> input with Bubble Sort (best case, linear) or Quick Sort (worst case with a last-element pivot, quadratic) to see the cases change.
        </p>
      </div>
    </div>
  );
}