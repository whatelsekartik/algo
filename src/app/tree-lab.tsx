"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useState } from "react";
import { buildTree, inorder, treeTrace, type TreeNode, type TreeOperation, type TreeStep } from "./tree-engine";

const defaults = [8, 3, 10, 1, 6, 14, 4, 7, 13];
function TreeCanvas({ root, active }: { root: TreeNode | null; active: number[] }) {
  const ordered = inorder(root);
  const nodes: { value: number; x: number; y: number; parent?: number }[] = [];
  function layout(node: TreeNode | null, depth: number, parent?: number) {
    if (!node) return;
    nodes.push({ value: node.value, x: 45 + ordered.indexOf(node.value) * 75, y: 40 + depth * 75, parent });
    layout(node.left, depth + 1, node.value); layout(node.right, depth + 1, node.value);
  }
  layout(root, 0);
  const width = Math.max(270, ordered.length * 75 + 20), height = Math.max(180, ...nodes.map(n => n.y + 45));
  if (!root) return <div className="tree-empty">The tree is empty. Insert a value to begin.</div>;
  return <div className="tree-svg-scroll"><svg viewBox={`0 0 ${width} ${height}`} style={{ minWidth: Math.min(width, 750) }} role="img" aria-label={`Binary search tree, in-order sequence ${ordered.join(", ")}`}>
    {nodes.filter(n => n.parent !== undefined).map(n => { const p = nodes.find(other => other.value === n.parent)!; return <line key={n.value} x1={p.x} y1={p.y} x2={n.x} y2={n.y} className="tree-edge" />; })}
    {nodes.map(n => <g key={n.value} className={"tree-node " + (active.includes(n.value) ? "active" : "")}><circle cx={n.x} cy={n.y} r="21" /><text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="central">{n.value}</text></g>)}
  </svg></div>;
}
export default function TreeLab() {
  const [steps, setSteps] = useState<TreeStep[]>(() => [{ root: buildTree(defaults), active: [], message: "Choose an operation to explore the tree.", done: true }]);
  const [pos, setPos] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1);
  const [value, setValue] = useState("5"), [raw, setRaw] = useState(defaults.join(", ")), [error, setError] = useState("");
  const step = steps[pos], last = steps.length - 1;
  useEffect(() => {
    if (!playing || pos >= last) return;
    const timer = setTimeout(() => { setPos(pos + 1); if (pos + 1 === last) setPlaying(false); }, 800 / speed);
    return () => clearTimeout(timer);
  }, [playing, pos, last, speed]);
  function seek(n: number) { setPlaying(false); setPos(Math.max(0, Math.min(last, n))); }
  function operation(op: TreeOperation) {
    const n = Number(value);
    if (!value.trim() || !Number.isInteger(n) || n < -99 || n > 99) { setError("Enter an integer from −99 to 99."); return; }
    if (op === "insert" && inorder(step.root).length >= 11 && !inorder(step.root).includes(n)) { setError("Use at most 11 distinct keys."); return; }
    const next = treeTrace(step.root, op, n);
    setError(""); setPlaying(false); setSteps(next); setPos(0);
  }
  function apply(e: React.FormEvent) {
    e.preventDefault();
    const values = raw.trim() ? raw.trim().split(/[\s,]+/).map(Number) : [];
    if (values.length > 11 || values.some(n => !Number.isInteger(n) || n < -99 || n > 99) || new Set(values).size !== values.length) { setError("Use up to 11 distinct integers from −99 to 99."); return; }
    setError(""); setPlaying(false); setSteps([{ root: buildTree(values), active: [], message: "Tree built in the given insertion order. Choose an operation.", done: true }]); setPos(0);
  }
  return <div className="workspace tree-page"><div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Binary search tree</div>
    <div className="graph-intro"><div><small>VISUAL LAB / DATA STRUCTURES</small><h1>Binary search tree</h1><p>Explore how ordering guides a search—and how links change when a node is inserted or removed.</p></div><a className="secondary" href="#lesson/binary">Explore binary search →</a></div>
    <div className="tree-layout"><div className="panel tree-panel"><TreeCanvas root={step.root} active={step.active} /><div className="tree-state"><strong aria-live="polite">{step.message}</strong><p className="help">In-order traversal: {inorder(step.root).join(" → ") || "empty"}</p><p className="help">{step.done ? "Operation complete." : "Operation in progress."} Starting a new operation uses the state currently shown.</p></div>
      <div className="dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" disabled={!pos} onClick={() => seek(pos - 1)}>← Step</button><button className="primary" disabled={!last} onClick={() => { if (pos === last) setPos(0); setPlaying(!playing); }}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={pos === last} onClick={() => seek(pos + 1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5, 1, 2, 4].map(n => <option key={n} value={n}>{n}×</option>)}</select></label><span>Step {pos + 1} / {steps.length}</span></div><input aria-label="Tree execution timeline" type="range" min={0} max={last} value={pos} onChange={e => seek(Number(e.target.value))} /></div></div>
      <aside className="panel tree-editor"><small>OPERATIONS</small><h2>Manipulate the tree</h2><label>Value<input value={value} onChange={e => setValue(e.target.value)} inputMode="numeric" /></label><div className="wrap"><button className="primary" onClick={() => operation("insert")}>Insert</button><button className="secondary" onClick={() => operation("search")}>Search</button><button className="secondary" onClick={() => operation("delete")}>Delete</button></div><form onSubmit={apply}><label>Build from insertion order<textarea rows={3} value={raw} onChange={e => setRaw(e.target.value)} /></label><button className="secondary">Build tree</button></form><p className="help">Up to 11 distinct integer keys, from −99 to 99. An empty input builds an empty tree.</p>{error && <p className="error" role="alert">{error}</p>}</aside></div>
    <article className="graph-explain"><h2>The ordering rule</h2><p>For every node, all keys in its left subtree are smaller and all keys in its right subtree are larger. Search follows just one branch at each comparison. An in-order traversal visits the keys in ascending order.</p><p>Deleting a node with two children replaces it with its in-order successor—the smallest key in the right subtree—then removes that successor from its old position. This reference uses unique keys and does not rebalance. Operations take O(h) time for height h: O(log n) for a balanced tree but O(n) for a chain.</p><p className="help">This visualization shows conceptual links and reference operations, not memory addresses or user-code instrumentation.</p></article>
  </div>;
}
