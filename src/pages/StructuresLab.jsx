import { useState } from "react";
import StackView from "../components/structures/StackView.jsx";
import QueueView from "../components/structures/QueueView.jsx";
import LinkedListView from "../components/structures/LinkedListView.jsx";
import BSTView from "../components/structures/BSTView.jsx";

const TABS = [
  { key: "stack", label: "Stack", Component: StackView },
  { key: "queue", label: "Queue", Component: QueueView },
  { key: "list", label: "Linked List", Component: LinkedListView },
  { key: "bst", label: "Binary Search Tree", Component: BSTView },
];

export default function StructuresLab() {
  const [tab, setTab] = useState("stack");
  const Active = TABS.find((t) => t.key === tab).Component;

  return (
    <div className="fade-in space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => window.history.back()} className="text-xs text-muted hover:text-white mr-2">
          ← Dashboard
        </button>
        <h1 className="text-lg font-bold text-white mr-2">Data Structures Lab</h1>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={
              "px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors " +
              (t.key === tab
                ? "bg-indigo border-indigo text-white"
                : "bg-panel2 border-border text-muted hover:text-white")
            }
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* key forces a fresh component (and fresh state) when you switch tabs */}
      <Active key={tab} />
    </div>
  );
}