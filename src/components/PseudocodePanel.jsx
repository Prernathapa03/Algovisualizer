export default function PseudocodePanel({ lines, activeLine }) {
  return (
    <div className="bg-panel border border-border rounded-xl p-3">
      <p className="text-[11px] font-bold text-muted tracking-wide mb-2">PSEUDOCODE</p>
      <pre className="text-xs leading-relaxed font-mono">
        {lines.map((line, i) => (
          <div
            key={i}
            className={
              "px-2 py-0.5 rounded " +
              (i === activeLine
                ? "bg-panel2 border-l-2 border-amber text-white"
                : "text-muted border-l-2 border-transparent")
            }
          >
            {line || "\u00A0"}
          </div>
        ))}
      </pre>
    </div>
  );
}