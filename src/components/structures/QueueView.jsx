import { useRef, useState } from "react";
import { Btn, TextInput, StructureLayout, KIND_STYLE, sleep, useAlive, parseValue } from "./shared.jsx";

const MAX = 8;

export default function QueueView() {
  const alive = useAlive();
  const nextId = useRef(5);
  const [items, setItems] = useState([
    { id: 1, val: 10 },
    { id: 2, val: 20 },
    { id: 3, val: 30 },
    { id: 4, val: 40 },
  ]);
  const [flash, setFlash] = useState(null);
  const [msg, setMsg] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  async function enqueue() {
    const v = parseValue(text);
    if (v === null) return setMsg({ kind: "error", text: "Enter a whole number from 1 to 999." });
    if (items.length >= MAX)
      return setMsg({ kind: "error", text: `Queue overflow: the queue is full (this demo holds ${MAX}).` });
    const id = nextId.current++;
    setBusy(true);
    setItems((p) => [...p, { id, val: v }]);
    setFlash({ id, kind: "new" });
    setMsg({ kind: "info", text: `enqueue(${v}): ${v} joins at the REAR, behind everyone already waiting. Size is now ${items.length + 1}. O(1).` });
    setText("");
    await sleep(700);
    if (!alive.current) return;
    setFlash(null);
    setBusy(false);
  }

  async function dequeue() {
    if (items.length === 0)
      return setMsg({ kind: "error", text: "Queue underflow: the queue is empty, so there is nobody to serve." });
    const front = items[0];
    setBusy(true);
    setFlash({ id: front.id, kind: "remove" });
    setMsg({ kind: "info", text: `dequeue(): ${front.val} was at the FRONT, so it leaves first. Whoever arrived earliest is served first (FIFO).` });
    await sleep(550);
    if (!alive.current) return;
    setItems((p) => p.slice(1));
    setFlash(null);
    setBusy(false);
  }

  async function peek() {
    if (items.length === 0) return setMsg({ kind: "error", text: "The queue is empty, so there is no front element." });
    const front = items[0];
    setBusy(true);
    setFlash({ id: front.id, kind: "found" });
    setMsg({ kind: "success", text: `peek(): the front element is ${front.val}. It stays in the queue.` });
    await sleep(900);
    if (!alive.current) return;
    setFlash(null);
    setBusy(false);
  }

  const visual = (
    <div className="bg-panel border border-border rounded-xl p-4 min-h-[400px] flex flex-col items-center justify-center overflow-x-auto">
      {items.length === 0 ? (
        <div className="border-2 border-dashed border-border rounded-lg px-10 py-6 text-xs text-muted">empty queue</div>
      ) : (
        <div className="flex items-center gap-2">
          {items.map((it, i) => {
            const kind = flash && flash.id === it.id ? flash.kind : "idle";
            return (
              <div key={it.id} className="flex items-center gap-2 fade-in">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-green h-3">
                    {i === 0 ? "FRONT" : i === items.length - 1 ? "REAR" : ""}
                  </span>
                  <div className={"w-14 h-14 rounded-lg border-2 flex items-center justify-center font-bold transition-colors " + KIND_STYLE[kind]}>
                    {it.val}
                  </div>
                </div>
                {i < items.length - 1 && <span className="text-muted mt-4">→</span>}
              </div>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-8 mt-8 text-[11px] text-muted">
        <span>◀ dequeue leaves from the front</span>
        <span>enqueue joins at the rear ▶</span>
      </div>
      <p className="text-[10px] text-muted mt-2">
        {items.length} / {MAX} used · First In, First Out
      </p>
    </div>
  );

  const controls = (
    <>
      <TextInput value={text} onChange={setText} onEnter={enqueue} placeholder="value 1-999" disabled={busy} />
      <Btn variant="primary" onClick={enqueue} disabled={busy}>ENQUEUE</Btn>
      <Btn onClick={dequeue} disabled={busy}>DEQUEUE</Btn>
      <Btn onClick={peek} disabled={busy}>PEEK</Btn>
      <span className="ml-auto" />
      <Btn variant="danger" onClick={() => { setItems([]); setMsg({ kind: "info", text: "Queue cleared." }); }} disabled={busy}>Clear</Btn>
    </>
  );

  return (
    <StructureLayout
      visual={visual}
      controls={controls}
      message={msg}
      complexity={[
        { op: "enqueue", time: "O(1)" },
        { op: "dequeue", time: "O(1)" },
        { op: "peek", time: "O(1)" },
        { op: "search", time: "O(n)" },
      ]}
      realWorld="Print job scheduling, customer-support ticket lines, and BFS (the pathfinding algorithm you saw in the Graph Lab) all use queues."
    />
  );
}