import { useState } from "react";
import RaceView from "../components/arena/RaceView.jsx";
import ComplexityView from "../components/arena/ComplexityView.jsx";
import QuizView from "../components/arena/QuizView.jsx";

const TABS = [
  { key: "race", label: "⚔️ Algorithm Race", Component: RaceView },
  { key: "complexity", label: "📈 Complexity Lab", Component: ComplexityView },
  { key: "quiz", label: "🧠 Quiz", Component: QuizView },
];

export default function Arena() {
  const [tab, setTab] = useState("race");
  const Active = TABS.find((t) => t.key === tab).Component;

  return (
    <div className="fade-in space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => window.history.back()} className="text-xs text-muted hover:text-white mr-2">
          ← Dashboard
        </button>
        <h1 className="text-lg font-bold text-white mr-2">Algorithm Arena</h1>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={
              "px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors " +
              (t.key === tab ? "bg-indigo border-indigo text-white" : "bg-panel2 border-border text-muted hover:text-white")
            }
          >
            {t.label}
          </button>
        ))}
      </div>
      <Active key={tab} />
    </div>
  );
}