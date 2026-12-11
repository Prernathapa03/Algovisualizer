import { useEffect, useRef } from "react";

/** Pause helper used by the step-by-step animations. */
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** True while the component is still on screen (stops animations after leaving the tab). */
export function useAlive() {
  const ref = useRef(true);
  useEffect(() => {
    ref.current = true;
    return () => {
      ref.current = false;
    };
  }, []);
  return ref;
}

/** Turns "42" into 42. Returns null unless it is a whole number from 1 to 999. */
export function parseValue(text) {
  const t = String(text).trim();
  if (!/^\d{1,3}$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 ? n : null;
}

export const KIND_STYLE = {
  idle: "border-indigo bg-panel2 text-white",
  new: "border-amber bg-amber/20 text-amber",
  visit: "border-amber bg-amber/20 text-amber",
  found: "border-green bg-green/20 text-green",
  remove: "border-red bg-red/20 text-red",
  order: "border-cyan bg-cyan/20 text-cyan",
};

export function Btn({ children, onClick, disabled, variant = "plain" }) {
  const styles = {
    plain: "bg-panel2 border border-border text-slate-200",
    primary: "bg-indigo border border-indigo text-white",
    danger: "bg-panel2 border border-red/60 text-red",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={"px-3 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 " + styles[variant]}
    >
      {children}
    </button>
  );
}

export function TextInput({ value, onChange, placeholder, disabled, onEnter, width = "w-24" }) {
  return (
    <input
      type="text"
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && onEnter && onEnter()}
      className={
        width +
        " bg-panel2 border border-border rounded-lg text-xs px-2 py-1.5 text-slate-200 placeholder:text-muted/60"
      }
    />
  );
}

/** Shared page layout: visual + controls on the left, explanation on the right. */
export function StructureLayout({ visual, controls, message, complexity, realWorld }) {
  const tone = {
    info: "border-border text-slate-200",
    success: "border-green/50 text-green bg-green/10",
    error: "border-red/50 text-red bg-red/10",
  };
  const kind = message ? message.kind : "info";
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
      <div className="space-y-3 min-w-0">
        {visual}
        <div className="bg-panel border border-border rounded-xl p-3 flex flex-wrap items-center gap-2">{controls}</div>
      </div>
      <div className="space-y-3">
        <div className={"rounded-xl border p-3 text-sm leading-relaxed min-h-[88px] " + (tone[kind] || tone.info)}>
          <p className="text-[10px] font-bold tracking-wide text-muted mb-1">WHAT JUST HAPPENED</p>
          {message ? message.text : "Pick an operation below to see it step by step."}
        </div>
        <div className="bg-panel border border-border rounded-xl p-3">
          <p className="text-[10px] font-bold tracking-wide text-muted mb-2">TIME COMPLEXITY</p>
          <table className="w-full text-xs">
            <tbody>
              {complexity.map((row) => (
                <tr key={row.op} className="border-b border-border/50 last:border-0">
                  <td className="py-1.5 text-slate-200">{row.op}</td>
                  <td className="py-1.5 text-right font-semibold text-amber">{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted px-1">
          <b>Real-world use:</b> {realWorld}
        </p>
      </div>
    </div>
  );
}