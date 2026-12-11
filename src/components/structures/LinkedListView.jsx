import { useRef, useState } from "react";
import { Btn, TextInput, StructureLayout, KIND_STYLE, sleep, useAlive, parseValue } from "./shared.jsx";

const MAX = 8;

export default function LinkedListView() {
  const alive = useAlive();
  const nextId = useRef(5);
  const [nodes, setNodes] = useState([
    { id: 1, val: 10 },
    { id: 2, val: 25 },
    { id: 3, val: 40 },
    { id: 4, val: 70 },
  ]);
  const [hl, setHl] = useState({}); // { nodeId: kind }
  const [flipped, setFlipped] = useState(0); // during reverse: how many nodes already point backwards
  const [msg, setMsg] = useState(null);
  const [text, setText] = useState("");
  const [posText, setPosText] = useState("1");
  const [busy, setBusy] = useState(false);

  const fail = (t) => setMsg({ kind: "error", text: t });

  /** Highlights nodes 0..upTo one at a time, like following the next pointers. */
  async function walk(upTo) {
    for (let i = 0; i <= upTo; i++) {
      if (!alive.current) return false;
      setHl({ [nodes[i].id]: "visit" });
      await sleep(420);
    }
    return true;
  }

  async function finish(delay = 700) {
    await sleep(delay);
    if (!alive.current) return;
    setHl({});
    setBusy(false);
  }

  async function insertHead() {
    const v = parseValue(text);
    if (v === null) return fail("Enter a whole number from 1 to 999.");
    if (nodes.length >= MAX) return fail(`The list is full (this demo holds ${MAX} nodes).`);
    const id = nextId.current++;
    setBusy(true);
    setNodes((p) => [{ id, val: v }, ...p]);
    setHl({ [id]: "new" });
    setMsg({ kind: "info", text: `Insert ${v} at the head: the new node's next pointer is set to the old head, then HEAD moves to the new node. No walking needed, so O(1).` });
    setText("");
    await finish();
  }

  async function insertTail() {
    const v = parseValue(text);
    if (v === null) return fail("Enter a whole number from 1 to 999.");
    if (nodes.length >= MAX) return fail(`The list is full (this demo holds ${MAX} nodes).`);
    setBusy(true);
    if (nodes.length > 0 && !(await walk(nodes.length - 1))) return;
    const id = nextId.current++;
    setNodes((p) => [...p, { id, val: v }]);
    setHl({ [id]: "new" });
    setMsg({ kind: "info", text: `Insert ${v} at the end: we had to walk through all ${nodes.length} node(s) to find the last one, then link the new node after it. O(n).` });
    setText("");
    await finish();
  }

  async function insertAt() {
    const v = parseValue(text);
    if (v === null) return fail("Enter a whole number from 1 to 999.");
    const p = Number(posText);
    if (!Number.isInteger(p) || p < 0 || p > nodes.length) return fail(`Position must be a whole number from 0 to ${nodes.length}.`);
    if (nodes.length >= MAX) return fail(`The list is full (this demo holds ${MAX} nodes).`);
    setBusy(true);
    if (p > 0 && !(await walk(p - 1))) return;
    const id = nextId.current++;
    setNodes((prev) => [...prev.slice(0, p), { id, val: v }, ...prev.slice(p)]);
    setHl({ [id]: "new" });
    setMsg({
      kind: "info",
      text: p === 0
        ? `Position 0 is the head, so ${v} is simply placed at the front.`
        : `Walked to the node at position ${p - 1}, pointed the new node ${v} at that node's old next, then pointed the node at ${v}. O(n).`,
    });
    setText("");
    await finish();
  }

  async function deleteValue() {
    const v = parseValue(text);
    if (v === null) return fail("Enter the value to delete (1 to 999).");
    setBusy(true);
    const idx = nodes.findIndex((n) => n.val === v);
    const last = idx === -1 ? nodes.length - 1 : idx;
    if (last >= 0 && !(await walk(last))) return;
    if (idx === -1) {
      setMsg({ kind: "error", text: `${v} is not in the list, so nothing was deleted. We checked all ${nodes.length} node(s).` });
      return finish(300);
    }
    setHl({ [nodes[idx].id]: "remove" });
    setMsg({ kind: "info", text: `Found ${v} at position ${idx}. The previous node's next pointer skips over it, so the node is unlinked. Finding it costs O(n).` });
    await sleep(650);
    if (!alive.current) return;
    const removeId = nodes[idx].id;
    setNodes((p) => p.filter((n) => n.id !== removeId));
    setText("");
    await finish(200);
  }

  async function search() {
    const v = parseValue(text);
    if (v === null) return fail("Enter the value to search for (1 to 999).");
    setBusy(true);
    const idx = nodes.findIndex((n) => n.val === v);
    const last = idx === -1 ? nodes.length - 1 : idx;
    if (last >= 0 && !(await walk(last))) return;
    if (idx === -1) {
      setMsg({ kind: "error", text: `${v} was not found after checking all ${nodes.length} node(s).` });
      return finish(300);
    }
    setHl({ [nodes[idx].id]: "found" });
    setMsg({ kind: "success", text: `Found ${v} at position ${idx} after ${idx + 1} comparison(s). A linked list cannot jump ahead, so search is O(n).` });
    await finish(900);
  }

  async function reverse() {
    if (nodes.length < 2) return fail("Add at least 2 nodes to see a reversal.");
    setBusy(true);
    for (let k = 1; k <= nodes.length; k++) {
      if (!alive.current) return;
      setFlipped(k);
      setHl({ [nodes[k - 1].id]: "visit" });
      setMsg({
        kind: "info",
        text:
          k === 1
            ? `Step 1: the first node (${nodes[0].val}) now points to NULL instead of the next node. It will become the tail.`
            : `Step ${k}: node ${nodes[k - 1].val} now points BACK to node ${nodes[k - 2].val}. The three pointers prev, current, next walk forward together.`,
      });
      await sleep(750);
    }
    if (!alive.current) return;
    setNodes((p) => [...p].reverse());
    setFlipped(0);
    setHl({});
    setMsg({ kind: "success", text: "Reversed! Every pointer now faces the other way and HEAD moves to the old last node. One pass through the list, so O(n)." });
    setBusy(false);
  }

  const n = nodes.length;
  const reversing = flipped > 0;
  const headIndex = reversing && flipped === n ? n - 1 : 0;

  const visual = (
    <div className="bg-panel border border-border rounded-xl p-4 min-h-[400px] flex flex-col items-center justify-center overflow-x-auto">
      {n === 0 ? (
        <div className="border-2 border-dashed border-border rounded-lg px-10 py-6 text-xs text-muted">empty list (HEAD → NULL)</div>
      ) : (
        <div className="flex items-center">
          {reversing && flipped >= 1 && <span className="text-[10px] font-bold text-muted mr-2">NULL</span>}
          {nodes.map((nd, i) => {
            const kind = hl[nd.id] || "idle";
            const arrowFlipped = flipped >= i + 2;
            return (
              <div key={nd.id} className="flex items-center fade-in">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-green h-3">{i === headIndex ? "HEAD" : ""}</span>
                  <div className={"flex rounded-lg border-2 overflow-hidden transition-colors " + KIND_STYLE[kind]}>
                    <div className="w-11 h-12 flex items-center justify-center font-bold">{nd.val}</div>
                    <div className="w-5 h-12 border-l-2 border-current/40 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    </div>
                  </div>
                </div>
                {i < n - 1 && (
                  <span className={"mx-1.5 mt-4 text-lg transition-colors " + (arrowFlipped ? "text-amber" : "text-muted")}>
                    {arrowFlipped ? "←" : "→"}
                  </span>
                )}
              </div>
            );
          })}
          {!(reversing && flipped === n) && <span className="text-[10px] font-bold text-muted ml-2 mt-4">→ NULL</span>}
        </div>
      )}
      <p className="text-[10px] text-muted mt-8">
        {n} / {MAX} nodes · each node stores a value and a pointer to the next node
      </p>
    </div>
  );

  const controls = (
    <>
      <TextInput value={text} onChange={setText} placeholder="value 1-999" disabled={busy} />
      <Btn variant="primary" onClick={insertHead} disabled={busy}>Insert at start</Btn>
      <Btn variant="primary" onClick={insertTail} disabled={busy}>Insert at end</Btn>
      <span className="flex items-center gap-1 text-xs text-muted">
        at position
        <TextInput value={posText} onChange={setPosText} disabled={busy} width="w-12" />
      </span>
      <Btn variant="primary" onClick={insertAt} disabled={busy}>Insert</Btn>
      <Btn onClick={deleteValue} disabled={busy}>Delete value</Btn>
      <Btn onClick={search} disabled={busy}>Search</Btn>
      <Btn onClick={reverse} disabled={busy}>Reverse</Btn>
      <span className="ml-auto" />
      <Btn variant="danger" onClick={() => { setNodes([]); setMsg({ kind: "info", text: "List cleared." }); }} disabled={busy}>Clear</Btn>
    </>
  );

  return (
    <StructureLayout
      visual={visual}
      controls={controls}
      message={msg}
      complexity={[
        { op: "insert at start", time: "O(1)" },
        { op: "insert at end", time: "O(n)" },
        { op: "insert at position", time: "O(n)" },
        { op: "delete / search", time: "O(n)" },
        { op: "reverse", time: "O(n)" },
      ]}
      realWorld="Music playlists (next / previous song), image viewers, and the internal chains used by hash tables."
    />
  );
}