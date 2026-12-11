/**
 * Renders the array as bars for the Searching Lab. It only reads the
 * current step's low/high/mid/current/found fields — it has no idea which
 * search algorithm produced them.
 */
export default function SearchBars({ array, low, high, mid, current, found }) {
  const max = Math.max(...array, 1);
  const showLabels = array.length <= 30;

  function colorFor(i) {
    const isHot = i === mid || i === current;
    if (isHot && found) return "bg-green";
    if (isHot) return "bg-amber";
    if (low !== null && high !== null && (i < low || i > high)) return "bg-panel2";
    return "bg-indigo";
  }

  function opacityFor(i) {
    if (low !== null && high !== null && (i < low || i > high)) return 0.35;
    return 1;
  }

  return (
    <div className="h-64 bg-panel border border-border rounded-xl p-4 flex gap-[3px] overflow-visible">
      {array.map((v, i) => {
        const heightPct = (v / max) * 100;
        return (
          <div key={i} className="relative flex-1 h-full" style={{ opacity: opacityFor(i) }}>
            {showLabels && (
              <span
                className="absolute left-1/2 -translate-x-1/2 text-[8px] text-muted whitespace-nowrap"
                style={{ bottom: `calc(${heightPct}% + 3px)` }}
              >
                {v}
              </span>
            )}
            {i === mid && (
              <span className="absolute left-1/2 -translate-x-1/2 -top-4 text-[8px] text-amber font-bold">mid</span>
            )}
            <div
              className={"bar absolute bottom-0 left-0 w-full rounded-t-sm " + colorFor(i)}
              style={{ height: `${heightPct}%`, minHeight: "4px" }}
              title={String(v)}
            />
          </div>
        );
      })}
    </div>
  );
}