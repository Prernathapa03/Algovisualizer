import { Link } from "react-router-dom";

const modules = [
  {
    to: "/sorting",
    title: "Sorting Lab",
    count: "7 algorithms",
    blurb: "Watch bars swap and sort, with live statistics, highlighted pseudocode and a plain-English explanation of every step.",
    items: ["Bubble", "Selection", "Insertion", "Merge", "Quick", "Heap", "Counting"],
    border: "border-indigo",
    text: "text-indigo",
    dot: "bg-indigo",
  },
  {
    to: "/searching",
    title: "Searching Lab",
    count: "3 algorithms",
    blurb: "See a search range shrink as the algorithm closes in on its target, or fail to find it.",
    items: ["Linear", "Binary", "Jump"],
    border: "border-cyan",
    text: "text-cyan",
    dot: "bg-cyan",
  },
  {
    to: "/graphs",
    title: "Graph & Pathfinding Lab",
    count: "4 algorithms",
    blurb: "Draw walls on a grid, then compare how each algorithm explores it to find a path.",
    items: ["BFS", "DFS", "Dijkstra", "A*"],
    border: "border-green",
    text: "text-green",
    dot: "bg-green",
  },
  {
    to: "/structures",
    title: "Data Structures Lab",
    count: "4 structures",
    blurb: "Push, pop, insert and delete, and watch pointers and tree nodes change step by step.",
    items: ["Stack", "Queue", "Linked List", "BST"],
    border: "border-amber",
    text: "text-amber",
    dot: "bg-amber",
  },
  {
    to: "/arena",
    title: "Algorithm Arena",
    count: "Race · Chart · Quiz",
    blurb: "Race algorithms on the same data, plot measured growth against theory, then test yourself.",
    items: ["Algorithm Race", "Complexity Lab", "Quiz"],
    border: "border-violet",
    text: "text-violet",
    dot: "bg-violet",
  },
];

const pillars = [
  { title: "Visualize", text: "Every algorithm runs one small step at a time, so you can see exactly what it is doing." },
  { title: "Measure", text: "Comparisons, swaps and run time are counted for real, not just quoted from a textbook." },
  { title: "Compare", text: "Race algorithms on identical data and plot how their work grows as the input grows." },
  { title: "Learn", text: "Pseudocode highlights in sync, each step is explained, and a quiz checks your understanding." },
];

export default function Dashboard() {
  return (
    <div className="fade-in space-y-8">
      <section>
        <h1 className="text-3xl font-bold text-white">Interactive Algorithm Learning Lab</h1>
        <p className="text-muted mt-2 max-w-2xl leading-relaxed">
          ALGOX turns algorithms and data structures into something you can watch, measure and compare. Pick a lab to begin.
        </p>
        <div className="flex flex-wrap gap-6 mt-5">
          <Stat value="18" label="algorithms & data structures" />
          <Stat value="5" label="interactive labs" />
          <Stat value="3" label="ways to compare: race, chart, quiz" />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {modules.map((m) => (
          <Link
            key={m.to}
            to={m.to}
            className={
              "group bg-panel border rounded-xl p-5 flex flex-col hover:-translate-y-0.5 transition-transform " + m.border
            }
          >
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-white font-bold">{m.title}</h2>
              <span className={"text-[11px] font-semibold " + m.text}>{m.count}</span>
            </div>
            <p className="text-muted text-sm leading-relaxed flex-1">{m.blurb}</p>
            <div className="flex flex-wrap gap-1.5 mt-4">
              {m.items.map((it) => (
                <span key={it} className="px-2 py-0.5 rounded-full bg-panel2 border border-border text-[11px] text-slate-200">
                  {it}
                </span>
              ))}
            </div>
            <p className={"text-sm font-semibold mt-4 " + m.text}>
              Open lab <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </p>
          </Link>
        ))}
      </section>

      <section>
        <h2 className="text-white font-bold mb-3">What makes ALGOX different</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map((p) => (
            <div key={p.title} className="bg-panel border border-border rounded-xl p-4">
              <p className="text-white font-semibold mb-1">{p.title}</p>
              <p className="text-muted text-sm leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs text-muted border-t border-border pt-4">
        Built with React, Vite and Tailwind CSS. Every algorithm is written by hand as a JavaScript generator that yields one step at a time, and no algorithm library is used.
      </p>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-bold text-white">{value}</span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}