"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useState } from "react";
import { listFromValues, listTrace, type ListOperation, type ListState } from "./list-engine";

function ListCanvas({ state }: { state: ListState }) {
  const nodes = state.nodes, width = Math.max(360, nodes.length * 135 + 30);
  const x = (id: number) => 65 + nodes.findIndex(node => node.id === id) * 135;
  return <div className="tree-svg-scroll"><svg viewBox={`0 0 ${width} 180`} style={{ minWidth: width }} role="img" aria-label={state.message}>
    <defs><marker id="list-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke"/></marker></defs>
    {nodes.filter(node => node.next !== null).map(node => { const from = x(node.id), to = x(node.next!), forward = to > from; return <path key={node.id} d={`M ${from + (forward ? 40 : -40)} 91 Q ${(from+to)/2} ${forward ? 30 : 155} ${to + (forward ? -40 : 40)} 91`} fill="none" className="list-edge" markerEnd="url(#list-arrow)"/>; })}
    {nodes.map(node => <g key={node.id} className="list-node"><rect x={x(node.id)-40} y="67" width="80" height="50" rx="6"/><text x={x(node.id)} y="85" textAnchor="middle">{node.value}</text><text x={x(node.id)} y="104" textAnchor="middle" className="list-node-id">#{node.id} → {node.next === null ? "∅" : `#${node.next}`}</text><text x={x(node.id)} y="55" textAnchor="middle" className="list-label">{[state.head === node.id && "HEAD", state.previous === node.id && "PREV", state.current === node.id && "CUR"].filter(Boolean).join(" · ")}</text></g>)}
    {!nodes.length && <text x="30" y="95" className="list-label">Empty list · head = null</text>}
  </svg></div>;
}
export default function ListLab() {
  const [steps, setSteps] = useState<ListState[]>(() => [listFromValues([4, 9, 2, 7])]);
  const [pos, setPos] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1);
  const [raw, setRaw] = useState("4, 9, 2, 7"), [index, setIndex] = useState("1"), [value, setValue] = useState("5"), [error, setError] = useState("");
  const state = steps[pos], last = steps.length - 1;
  useEffect(() => { if (!playing || pos >= last) return; const timer = setTimeout(() => { setPos(pos + 1); if (pos + 1 === last) setPlaying(false); }, 900 / speed); return () => clearTimeout(timer); }, [playing, pos, last, speed]);
  function seek(n: number) { setPlaying(false); setPos(Math.max(0, Math.min(last, n))); }
  function perform(kind: ListOperation["kind"]) {
    if (!state.done) { setError("Finish the current operation before starting another."); return; }
    const i = Number(index), v = Number(value), length = state.nodes.length;
    if (kind !== "reverse" && (!index.trim() || !Number.isInteger(i) || i < 0 || i > length || (kind === "delete" && i === length))) { setError("Choose a valid list index."); return; }
    if (kind === "insert" && (length >= 8 || !value.trim() || !Number.isInteger(v) || v < -99 || v > 99)) { setError("Use at most 8 nodes and a value from −99 to 99."); return; }
    const op: ListOperation = kind === "reverse" ? { kind } : kind === "insert" ? { kind, index:i, value:v } : { kind, index:i };
    setSteps(listTrace(state, op)); setPos(0); setPlaying(false); setError("");
  }
  function build(e: React.FormEvent) { e.preventDefault(); const values = raw.trim() ? raw.trim().split(/[\s,]+/).map(Number) : []; if (values.length > 8 || values.some(v => !Number.isInteger(v) || v < -99 || v > 99)) { setError("Use up to 8 integers from −99 to 99."); return; } setSteps([listFromValues(values)]); setPos(0); setPlaying(false); setError(""); }
  return <div className="workspace tree-page"><div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Linked list</div><div className="graph-intro"><div><small>VISUAL LAB / POINTER STRUCTURES</small><h1>Singly linked list</h1><p>Follow node identities and next pointers as you insert, delete, and reverse a list.</p></div><a className="secondary" href="#lesson/array">Compare arrays →</a></div>
    <div className="tree-layout"><div className="panel tree-panel"><ListCanvas state={state}/><div className="tree-state"><strong aria-live="polite">{state.message}</strong><p className="help">Head: {state.head === null ? "null" : `#${state.head}`} · Previous: {state.previous === null ? "null" : `#${state.previous}`} · Current: {state.current === null ? "null" : `#${state.current}`}</p><p className="help">Nodes remain visible even when temporarily detached, so pointer changes are not hidden. Finish an operation before starting another.</p></div><div className="dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" disabled={!pos} onClick={() => seek(pos-1)}>← Step</button><button className="primary" disabled={!last} onClick={() => { if (pos === last) setPos(0); setPlaying(!playing); }}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={pos === last} onClick={() => seek(pos+1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5,1,2,4].map(v => <option key={v} value={v}>{v}×</option>)}</select></label><span>Step {pos+1} / {steps.length}</span></div><input aria-label="Linked list timeline" type="range" min={0} max={last} value={pos} onChange={e => seek(Number(e.target.value))}/></div></div>
    <aside className="panel tree-editor"><small>LIST OPERATIONS</small><h2>Edit the list</h2><label>Index<input type="number" value={index} onChange={e => setIndex(e.target.value)} min="0"/></label><label>Value<input type="number" value={value} onChange={e => setValue(e.target.value)}/></label><div className="wrap"><button className="primary" onClick={() => perform("insert")}>Insert</button><button className="secondary" onClick={() => perform("delete")}>Delete</button><button className="secondary" onClick={() => perform("reverse")}>Reverse</button></div><form onSubmit={build}><label>Build from values<textarea rows={3} value={raw} onChange={e => setRaw(e.target.value)} /></label><button className="secondary">Build list</button></form><p className="help">Up to 8 integers from −99 to 99. Duplicates are allowed; node IDs distinguish them.</p>{error && <p className="error" role="alert">{error}</p>}</aside></div>
    <article className="graph-explain"><h2>Links instead of positions</h2><p>Each node holds a value and a link to the next node. Head identifies the first node; null marks the end. Nodes need not occupy adjacent locations in memory. The IDs here are conceptual identifiers, not real memory addresses.</p><p>Following links to index i takes O(i) time. Inserting or deleting at a known predecessor uses O(1) link updates, but locating that predecessor can take O(n). Reversal visits every node once, using O(n) time and O(1) auxiliary pointers.</p></article>
  </div>;
}
