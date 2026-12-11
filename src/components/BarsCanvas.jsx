/**
 * Renders the array as animated bars, with the value shown above each bar
 * (when there are 25 bars or fewer, to avoid clutter). It has no idea which
 * algorithm is running — it only reads the current step's array + index sets
 * and colours/labels bars accordingly.
 */
const COLORS = {
  sorted: "bg-green",
  pivot: "bg-violet",
  swapping: "bg-red",
  comparing: "bg-amber",
  idle: "bg-indigo",
};

export default function BarsCanvas({ array, comparing, swapping, pivot, sortedIdx }) {
  const max = Math.max(...array, 1);
  const showLabels = array.length <= 25;

  function colorFor(i) {
    if (sortedIdx.includes(i)) return COLORS.sorted;
    if (pivot === i) return COLORS.pivot;
    if (swapping.includes(i)) return COLORS.swapping;
    if (comparing.includes(i)) return COLORS.comparing;
    return COLORS.idle;
  }

  return (
    <div className="h-64 bg-panel border border-border rounded-xl p-4 flex gap-[3px] overflow-visible">
      {array.map((v, i) => {
        const heightPct = (v / max) * 100;
        return (
          <div key={i} className="relative flex-1 h-full">
            {showLabels && (
              <span
                className="absolute left-1/2 -translate-x-1/2 text-[8px] text-muted whitespace-nowrap"
                style={{ bottom: `calc(${heightPct}% + 3px)` }}
              >
                {v}
              </span>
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