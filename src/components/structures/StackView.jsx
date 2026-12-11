import { useRef, useState } from "react";
import { Btn, TextInput, StructureLayout, KIND_STYLE, sleep, useAlive, parseValue } from "./shared.jsx";

const MAX = 8;

export default function StackView() {
  const alive = useAlive();
  const nextId = useRef(4);
  const [items, setItems] = useState([
    { id: 1, val: 10 },
    { id: 2, val: 20 },
    { id: 3, val: 30 },
  ]);
  const [flash, setFlash] = useState(null); // { id, kind }
  const [msg, setMsg] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  async function push() {
    const v = parseValue(text);
    if (v === null) return setMsg({ kind: "error", text: "Enter a whole number from 1 to 999." });
    if (items.length >= MAX)
      return setMsg({
        kind: "error",
        text: `Stack overflow: the stack is full (this demo holds ${MAX}). A real stack with fixed size behaves the same way.`,
      });
    const id = nextId.current++;
    setBusy(true);
    setItems((p) => [...p, { id, val: v }]);
    setFlash({ id, kind: "new" });
    setMsg({ kind: "info", text: `push(${v}): ${v} is placed on TOP of the stack. Size is now ${items.length + 1}. Only the top is ever touched, so this is O(1).` });
    setText("");
    await sleep(700);
    if (!alive.current) return;
    setFlash(null);
    setBusy(false);
  }

  async function pop() {
    if (items.length === 0)
      return setMsg({ kind: "error", text: "Stack underflow: the stack is empty, so there is nothing to pop." });
    const top = items[items.length - 1];
    setBusy(true);
    setFlash({ id: top.id, kind: "remove" });
    setMsg({ kind: "info", text: `pop(): the TOP element ${top.val} is removed and returned. The last item pushed is the first one out (LIFO).` });
    await sleep(550);
    if (!alive.current) return;
    setItems((p) => p.slice(0, -1));
    setFlash(null);
    setBusy(false);
  }

  async function peek() {
    if (items.length === 0) return setMsg({ kind: "error", text: "The stack is empty, so there is no top element to peek at." });
    const top = items[items.length - 1];
    setBusy(true);
    setFlash({ id: top.id, kind: "found" });
    setMsg({ kind: "success", text: `peek(): the top element is ${top.val}. Looking does not remove it, the size stays ${items.length}.` });
    await sleep(900);
    if (!alive.current) return;
    setFlash(null);
    setBusy(false);
  }

  const visual = (
    <div className="bg-panel border border-border rounded-xl p-4 min-h-[400px] flex flex-col items-center justify-end">
      {items.length === 0 && (
        <div className="border-2 border-dashed border-border rounded-lg px-10 py-6 text-xs text-muted mb-2">empty stack</div>
      )}
      <div className="flex flex-col-reverse items-center gap-1.5">
        {items.map((it, i) => {
          const isTop = i === items.length - 1;
          const kind = flash && flash.id === it.id ? flash.kind : "idle";
          return (
            <div key={it.id} className="relative fade-in">
              <div className={"w-40 h-10 rounded-lg border-2 flex items-center justify-center font-bold transition-colors " + KIND_STYLE[kind]}>
                {it.val}
              </div>
              {isTop && (
                <span className="absolute left-full ml-3 top-1/2 -translate-y-1/2 text-xs font-bold text-amber whitespace-nowrap">
                  ← TOP
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="w-48 h-1.5 bg-border rounded mt-1" />
      <p className="text-[10px] text-muted mt-2">
        {items.length} / {MAX} used · Last In, First Out
      </p>
    </div>
  );

  const controls = (
    <>
      <TextInput value={text} onChange={setText} onEnter={push} placeholder="value 1-999" disabled={busy} />
      <Btn variant="primary" onClick={push} disabled={busy}>PUSH</Btn>
      <Btn onClick={pop} disabled={busy}>POP</Btn>
      <Btn onClick={peek} disabled={busy}>PEEK</Btn>
      <span className="ml-auto" />
      <Btn variant="danger" onClick={() => { setItems([]); setMsg({ kind: "info", text: "Stack cleared." }); }} disabled={busy}>Clear</Btn>
    </>
  );

  return (
    <StructureLayout
      visual={visual}
      controls={controls}
      message={msg}
      complexity={[
        { op: "push", time: "O(1)" },
        { op: "pop", time: "O(1)" },
        { op: "peek", time: "O(1)" },
        { op: "search", time: "O(n)" },
      ]}
      realWorld="The browser Back button, undo / redo in editors, and the call stack that tracks function calls in your program."
    />
  );
}