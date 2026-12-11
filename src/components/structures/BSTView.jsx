import { useState } from "react";
import { Btn, TextInput, StructureLayout, sleep, useAlive, parseValue } from "./shared.jsx";

const MAX_NODES = 15;
const X_STEP = 50;
const Y_STEP = 62;
const R = 18;

/* ---- plain recursive tree helpers (each returns a NEW tree, never edits in place) ---- */
const insertNode = (n, v) =>
  !n ? { val: v, left: null, right: null } : v < n.val ? { ...n, left: insertNode(n.left, v) } : { ...n, right: insertNode(n.right, v) };

const minNode = (n) => (n.left ? minNode(n.left) : n);

const deleteNode = (n, v) => {
  if (!n) return null;
  if (v < n.val) return { ...n, left: deleteNode(n.left, v) };
  if (v > n.val) return { ...n, right: deleteNode(n.right, v) };
  if (!n.left) return n.right;
  if (!n.right) return n.left;
  const successor = minNode(n.right);
  return { ...n, val: successor.val, right: deleteNode(n.right, successor.val) };
};

/** Values we compare against on the way to v (stops at v, or at the empty spot). */
function pathTo(root, v) {
  const path = [];
  let cur = root;
  while (cur) {
    path.push(cur.val);
    if (v === cur.val) return { path, found: true };
    cur = v < cur.val ? cur.left : cur.right;
  }
  return { path, found: false };
}

const findNode = (n, v) => (!n ? null : v === n.val ? n : v < n.val ? findNode(n.left, v) : findNode(n.right, v));
const countNodes = (n) => (n ? 1 + countNodes(n.left) + countNodes(n.right) : 0);

const inorder = (n, out = []) => (n ? (inorder(n.left, out), out.push(n.val), inorder(n.right, out), out) : out);
const preorder = (n, out = []) => (n ? (out.push(n.val), preorder(n.left, out), preorder(n.right, out), out) : out);
const postorder = (n, out = []) => (n ? (postorder(n.left, out), postorder(n.right, out), out.push(n.val), out) : out);

/** x = position in sorted order, y = depth. Keeps the tree readable without overlap. */
function layout(root) {
  const pos = new Map();
  let i = 0;
  let maxDepth = 0;
  (function walk(n, d) {
    if (!n) return;
    walk(n.left, d + 1);
    pos.set(n.val, { x: i++, y: d });
    maxDepth = Math.max(maxDepth, d);
    walk(n.right, d + 1);
  })(root, 0);
  return { pos, maxDepth };
}

function buildFrom(values) {
  return values.reduce((t, v) => insertNode(t, v), null);
}

const NODE_FILL = {
  idle: { fill: "#1A2847", stroke: "#6366F1", text: "#FFFFFF" },
  visit: { fill: "#4a3510", stroke: "#F59E0B", text: "#F59E0B" },
  found: { fill: "#123a24", stroke: "#22C55E", text: "#22C55E" },
  remove: { fill: "#4a1a1a", stroke: "#EF4444", text: "#EF4444" },
  order: { fill: "#0f3347", stroke: "#38BDF8", text: "#38BDF8" },
};

export default function BSTView() {
  const alive = useAlive();
  const [tree, setTree] = useState(() => buildFrom([50, 30, 70, 20, 40, 60, 80]));
  const [hl, setHl] = useState({}); // { value: kind }
  const [output, setOutput] = useState(null); // { name, values }
  const [msg, setMsg] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const fail = (t) => setMsg({ kind: "error", text: t });

  async function showPath(path, upTo = path.length) {
    for (let i = 0; i < upTo; i++) {
      if (!alive.current) return false;
      setHl((prev) => ({ ...prev, [path[i]]: "visit" }));
      await sleep(480);
    }
    return true;
  }

  async function done(delay = 800) {
    await sleep(delay);
    if (!alive.current) return;
    setHl({});
    setBusy(false);
  }

  const describePath = (path, v) =>
    path.map((w) => `${v} ${v < w ? "<" : v > w ? ">" : "="} ${w}${v === w ? "" : v < w ? " → go left" : " → go right"}`).join(", ");

  async function insert() {
    const v = parseValue(text);
    if (v === null) return fail("Enter a whole number from 1 to 999.");
    if (countNodes(tree) >= MAX_NODES) return fail(`The tree is full (this demo holds ${MAX_NODES} nodes).`);
    const { path, found } = pathTo(tree, v);
    if (found) return fail(`${v} is already in the tree. A BST does not store duplicates.`);
    setBusy(true);
    setOutput(null);
    if (!(await showPath(path))) return;
    setTree((t) => insertNode(t, v));
    setHl({ [v]: "found" });
    setMsg({
      kind: "info",
      text: path.length === 0
        ? `The tree was empty, so ${v} becomes the root.`
        : `${describePath(path, v)}. Reached an empty spot, so ${v} is inserted there as a new leaf. Cost: one comparison per level, O(log n) on a balanced tree.`,
    });
    setText("");
    await done();
  }

  async function search() {
    const v = parseValue(text);
    if (v === null) return fail("Enter the value to search for (1 to 999).");
    const { path, found } = pathTo(tree, v);
    if (path.length === 0) return fail("The tree is empty.");
    setBusy(true);
    setOutput(null);
    if (!(await showPath(path))) return;
    if (found) {
      setHl({ [v]: "found" });
      setMsg({ kind: "success", text: `${describePath(path, v)}. Found ${v} after ${path.length} comparison(s). Each step discards a whole subtree.` });
    } else {
      setMsg({ kind: "error", text: `${describePath(path, v)}. Hit an empty spot, so ${v} is not in the tree.` });
    }
    await done(1000);
  }

  async function remove() {
    const v = parseValue(text);
    if (v === null) return fail("Enter the value to delete (1 to 999).");
    const { path, found } = pathTo(tree, v);
    if (path.length === 0) return fail("The tree is empty.");
    setBusy(true);
    setOutput(null);
    if (!(await showPath(path))) return;
    if (!found) {
      setMsg({ kind: "error", text: `${describePath(path, v)}. ${v} is not in the tree, so nothing was deleted.` });
      return done(400);
    }
    const node = findNode(tree, v);
    let why;
    if (!node.left && !node.right) why = `${v} is a leaf (no children), so it is simply removed.`;
    else if (!node.left || !node.right) why = `${v} has one child, so that child takes its place.`;
    else why = `${v} has two children. It is replaced by its in-order successor ${minNode(node.right).val} (the smallest value in its right subtree), and that successor is removed from below.`;
    setHl({ [v]: "remove" });
    setMsg({ kind: "info", text: why });
    await sleep(900);
    if (!alive.current) return;
    setTree((t) => deleteNode(t, v));
    setText("");
    await done(200);
  }

  async function traverse(name, fn, explain) {
    if (!tree) return fail("The tree is empty.");
    const order = fn(tree);
    setBusy(true);
    setHl({});
    setOutput({ name, values: [] });
    for (let i = 0; i < order.length; i++) {
      if (!alive.current) return;
      setHl((prev) => {
        const next = {};
        Object.keys(prev).forEach((k) => (next[k] = "order"));
        next[order[i]] = "visit";
        return next;
      });
      setOutput({ name, values: order.slice(0, i + 1) });
      await sleep(550);
    }
    setHl(Object.fromEntries(order.map((x) => [x, "order"])));
    setMsg({ kind: "success", text: `${name}: ${order.join(", ")}. ${explain}` });
    await done(900);
  }

  const { pos, maxDepth } = layout(tree);
  const nodeCount = pos.size;
  const width = Math.max(nodeCount, 1) * X_STEP + 20;
  const height = (maxDepth + 1) * Y_STEP + 30;
  const px = (p) => 30 + p.x * X_STEP;
  const py = (p) => 28 + p.y * Y_STEP;

  const edges = [];
  const nodesToDraw = [];
  (function walk(n) {
    if (!n) return;
    const p = pos.get(n.val);
    nodesToDraw.push({ val: n.val, p });
    [n.left, n.right].forEach((c) => {
      if (c) {
        const cp = pos.get(c.val);
        edges.push({ key: n.val + "-" + c.val, x1: px(p), y1: py(p), x2: px(cp), y2: py(cp) });
        walk(c);
      }
    });
  })(tree);

  const visual = (
    <div className="bg-panel border border-border rounded-xl p-4 min-h-[400px] flex flex-col">
      <div className="flex-1 overflow-x-auto flex items-start justify-center">
        {tree ? (
          <svg width={width} height={height} className="shrink-0">
            {edges.map((e) => (
              <line key={e.key} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="#2A3A5C" strokeWidth="2" />
            ))}
            {nodesToDraw.map(({ val, p }) => {
              const c = NODE_FILL[hl[val] || "idle"];
              return (
                <g key={val}>
                  <circle cx={px(p)} cy={py(p)} r={R} fill={c.fill} stroke={c.stroke} strokeWidth="2.5" style={{ transition: "all 200ms" }} />
                  <text x={px(p)} y={py(p) + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill={c.text}>
                    {val}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <div className="border-2 border-dashed border-border rounded-lg px-10 py-6 text-xs text-muted self-center">empty tree</div>
        )}
      </div>
      {output && (
        <div className="mt-3 border-t border-border pt-3">
          <p className="text-[10px] font-bold tracking-wide text-muted mb-1">{output.name.toUpperCase()} OUTPUT</p>
          <div className="flex flex-wrap gap-1.5 min-h-[28px]">
            {output.values.map((x, i) => (
              <span key={i} className="px-2 py-1 rounded-md bg-cyan/20 border border-cyan/50 text-cyan text-xs font-bold">
                {x}
              </span>
            ))}
          </div>
        </div>
      )}
      <p className="text-[10px] text-muted mt-3 text-center">
        {nodeCount} / {MAX_NODES} nodes · smaller values go left, larger values go right
      </p>
    </div>
  );

  const controls = (
    <>
      <TextInput value={text} onChange={setText} onEnter={insert} placeholder="value 1-999" disabled={busy} />
      <Btn variant="primary" onClick={insert} disabled={busy}>INSERT</Btn>
      <Btn onClick={search} disabled={busy}>SEARCH</Btn>
      <Btn onClick={remove} disabled={busy}>DELETE</Btn>
      <span className="w-px h-6 bg-border mx-1" />
      <Btn onClick={() => traverse("Inorder", inorder, "Left, then node, then right. On a BST this always gives the values in sorted order.")} disabled={busy}>INORDER</Btn>
      <Btn onClick={() => traverse("Preorder", preorder, "Node first, then left, then right. Useful for copying a tree.")} disabled={busy}>PREORDER</Btn>
      <Btn onClick={() => traverse("Postorder", postorder, "Left, then right, then the node last. Useful for deleting a tree safely.")} disabled={busy}>POSTORDER</Btn>
      <span className="ml-auto" />
      <Btn onClick={() => { setTree(buildFrom([50, 30, 70, 20, 40, 60, 80])); setOutput(null); setMsg({ kind: "info", text: "Loaded the example tree: 50, 30, 70, 20, 40, 60, 80." }); }} disabled={busy}>Example</Btn>
      <Btn variant="danger" onClick={() => { setTree(null); setOutput(null); setMsg({ kind: "info", text: "Tree cleared." }); }} disabled={busy}>Clear</Btn>
    </>
  );

  return (
    <StructureLayout
      visual={visual}
      controls={controls}
      message={msg}
      complexity={[
        { op: "insert / search / delete (balanced)", time: "O(log n)" },
        { op: "insert / search / delete (worst)", time: "O(n)" },
        { op: "any traversal", time: "O(n)" },
      ]}
      realWorld="Keeping data sorted while still allowing fast lookups, such as dictionaries, database indexes, and autocomplete. Inserting values already in order (1, 2, 3...) makes a lopsided tree and the worst case."
    />
  );
}