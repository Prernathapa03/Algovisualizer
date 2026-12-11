export default function StatsPanel({ comparisons, swaps, timeMs, complexity }) {
  const items = [
    { label: "Comparisons", value: comparisons, color: "text-amber" },
    { label: "Swaps / Writes", value: swaps, color: "text-red" },
    { label: "Time", value: `${timeMs.toFixed(3)} ms`, color: "text-green" },
  ];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {items.map((it) => (
          <div key={it.label} className="bg-panel2 border border-border rounded-lg p-2 text-center">
            <p className={"font-bold text-base " + it.color}>{it.value}</p>
            <p className="text-[10px] text-muted mt-0.5">{it.label}</p>
          </div>
        ))}
      </div>
      <div className="bg-panel border border-border rounded-xl p-2 text-center text-xs text-muted">
        Avg {complexity.average} &nbsp;·&nbsp; Worst {complexity.worst} &nbsp;·&nbsp; Space {complexity.space}
      </div>
    </div>
  );
}