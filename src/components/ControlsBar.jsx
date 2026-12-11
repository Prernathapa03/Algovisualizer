import { inputTypes } from "../data/sortingMeta.js";

export default function ControlsBar({
  playing,
  onPlay,
  onPause,
  onStep,
  onReset,
  speed,
  setSpeed,
  size,
  setSize,
  inputType,
  setInputType,
  onShuffle,
  atEnd,
}) {
  return (
    <div className="bg-panel border border-border rounded-xl p-3 flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2">
        {!playing ? (
          <button
            onClick={onPlay}
            disabled={atEnd}
            className="px-4 py-1.5 rounded-lg bg-green text-white text-xs font-bold disabled:opacity-40"
          >
            ▶ Play
          </button>
        ) : (
          <button onClick={onPause} className="px-4 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold">
            ❚❚ Pause
          </button>
        )}
        <button
          onClick={onStep}
          disabled={playing || atEnd}
          className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold disabled:opacity-40"
        >
          Step
        </button>
        <button onClick={onReset} className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold">
          Reset
        </button>
        <button onClick={onShuffle} className="px-3 py-1.5 rounded-lg bg-panel2 border border-border text-xs font-bold">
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
          min="6"
          max="60"
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
          className="accent-indigo"
          disabled={playing}
        />
      </label>

      <select
        value={inputType}
        onChange={(e) => setInputType(e.target.value)}
        disabled={playing}
        className="ml-auto bg-panel2 border border-border rounded-lg text-xs px-2 py-1.5 text-slate-200"
      >
        {inputTypes.map((t) => (
          <option key={t.id} value={t.id}>
            Input: {t.label}
          </option>
        ))}
      </select>
    </div>
  );
}