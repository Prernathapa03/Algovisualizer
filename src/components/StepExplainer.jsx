export default function StepExplainer({ stepIndex, totalSteps, message }) {
  return (
    <div className="bg-panel border border-border rounded-xl p-3 fade-in" key={stepIndex}>
      <span className="inline-block px-2 py-0.5 rounded-full bg-indigo text-white text-[10px] font-bold mb-2">
        STEP {stepIndex} / {totalSteps}
      </span>
      <p className="text-sm text-slate-200 leading-relaxed">{message || "Press Play to begin."}</p>
    </div>
  );
}