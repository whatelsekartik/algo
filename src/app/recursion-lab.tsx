"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { fibonacciEvents, recursionStates } from "./recursion-engine";

function Run({ n }: { n: number }) {
  const events = useMemo(() => fibonacciEvents(n), [n]);
  const states = useMemo(() => recursionStates(events), [events]);
  // Start on the first real event (the root call fib(n)) rather than the
  // empty pre-call state, so the canvas opens on a meaningful call tree.
  const [pos, setPos] = useState(1), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1);
  const state = states[pos], last = events.length;
  useEffect(() => {
    if (!playing || pos >= last) return;
    const timer = setTimeout(() => { setPos(pos + 1); if (pos + 1 === last) setPlaying(false); }, 800 / speed);
    return () => clearTimeout(timer);
  }, [playing, pos, last, speed]);
  function seek(value: number) { setPlaying(false); setPos(Math.max(0, Math.min(last, value))); }
  const calls = events.filter(e => e.type === "call");
  const positions = new Map<number, { x: number; y: number }>();
  let leaves = 0, depthMax = 0;
  function layout(id: number, depth: number): number {
    depthMax = Math.max(depthMax, depth);
    const children = calls.filter(c => c.parent === id);
    const x = children.length ? (layout(children[0].id, depth + 1) + layout(children[1].id, depth + 1)) / 2 : 45 + leaves++ * 72;
    positions.set(id, { x, y: 40 + depth * 76 });
    return x;
  }
  layout(0, 0);
  const width = Math.max(320, leaves * 72 + 20), height = Math.max(130, (depthMax + 1) * 76 + 10);
  const current = state.stack.at(-1);
  return <><div className="rec-layout"><div className="panel rec-canvas"><div className="tree-svg-scroll"><svg viewBox={`0 0 ${width} ${height}`} style={{ minWidth: Math.min(width, 1000) }} role="img" aria-label={`Recursive call tree. ${state.message}`}>
    {state.calls.filter(c => c.parent !== null).map(c => { const p = positions.get(c.parent!)!, q = positions.get(c.id)!; return <line className="tree-edge" key={c.id} x1={p.x} y1={p.y} x2={q.x} y2={q.y} />; })}
    {state.calls.map(c => { const p = positions.get(c.id)!; return <g className={"rec-node " + (c.id === current ? "current" : c.status)} key={c.id}><circle cx={p.x} cy={p.y} r="23" /><text x={p.x} y={p.y - 3} textAnchor="middle" dominantBaseline="central">{c.n}</text><text x={p.x} y={p.y + 11} textAnchor="middle" className="rec-result">{c.result === null ? "?" : `→ ${c.result}`}</text></g>; })}
  </svg></div><p className="inset help">Each circle is a separate call, even when its argument has appeared before. The highlighted circle is the current stack frame; a returned value appears inside its node.</p></div>
  <aside className="panel rec-inspector"><small>CALL STACK · BOTTOM → TOP</small><p aria-live="polite">{state.message}</p><ol>{state.stack.map(id => { const frame = state.calls.find(c => c.id === id)!; return <li key={id}>fib({frame.n}){id === current ? " ← current" : " · waiting"}</li>; })}</ol>{!state.stack.length && <p className="help">Stack empty</p>}<p>Calls created: {state.calls.length}</p><p>Result: {pos === last ? state.calls[0]?.result : "not returned yet"}</p></aside></div>
  <div className="panel dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(1)}>Restart</button><button className="secondary" disabled={pos <= 1} onClick={() => seek(pos - 1)}>← Step</button><button className="primary" onClick={() => { if (pos === last) setPos(1); setPlaying(!playing); }}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={pos === last} onClick={() => seek(pos + 1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5, 1, 2, 4].map(v => <option key={v} value={v}>{v}×</option>)}</select></label><span>Event {pos} / {last}</span></div><input aria-label="Recursion timeline" type="range" min={1} max={last} value={pos} onChange={e => seek(Number(e.target.value))} /></div></>;
}
export default function RecursionLab() {
  const [input, setInput] = useState("5"), [n, setN] = useState(5), [error, setError] = useState("");
  return <div className="workspace rec-page"><div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Recursion</div><div className="graph-intro"><div><small>VISUAL LAB / RECURSION</small><h1>Follow the call stack</h1><p>See recursive Fibonacci create calls, reach base cases, and return values to waiting callers.</p></div><a className="secondary" href="#lesson/fib">Compare tabulation →</a></div>
    <form className="panel dp-input wrap" onSubmit={e => { e.preventDefault(); const value = Number(input); if (!input.trim() || !Number.isInteger(value) || value < 0 || value > 7) { setError("Choose an integer from 0 to 7."); return; } setError(""); setN(value); }}><label>Fibonacci index n<input type="number" min="0" max="7" value={input} onChange={e => setInput(e.target.value)} /></label><button className="primary">Build trace</button>{error && <p className="error" role="alert">{error}</p>}</form>
    <Run key={n} n={n} />
    <article className="graph-explain"><h2>Calls, returns and repeated work</h2><p>The recursive definition is F(0) = 0, F(1) = 1, and F(n) = F(n − 1) + F(n − 2). A call waits while each child is calculated, then combines the returned values. Base cases stop the recursion.</p><p>Notice that the same argument may appear in several branches. This direct recursive version takes exponential time, O(φⁿ), and uses O(n) call-stack space. Memoization avoids repeated work; tabulation computes each state from earlier results.</p><details><summary>Reference pseudocode</summary><pre>{"fib(n):\n  if n < 2: return n\n  return fib(n - 1) + fib(n - 2)"}</pre></details><p className="help">The tree is generated by the reference recursion, not by arbitrary edited code. Input is capped at 7 to keep the visualization readable.</p></article>
  </div>;
}
