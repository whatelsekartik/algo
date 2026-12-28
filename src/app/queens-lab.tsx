"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { queensEvents, queensStates } from "./queens-engine";

function Run({ n }: { n: number }) {
  const events = useMemo(() => queensEvents(n), [n]);
  const states = useMemo(() => queensStates(events), [events]);
  const [pos, setPos] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1);
  const state = states[pos], last = events.length;
  useEffect(() => {
    if (!playing || pos >= last) return;
    const timer = setTimeout(() => { setPos(pos + 1); if (pos + 1 === last) setPlaying(false); }, 650 / speed);
    return () => clearTimeout(timer);
  }, [playing, pos, last, speed]);
  function seek(n: number) { setPlaying(false); setPos(Math.max(0, Math.min(last, n))); }
  return <><div className="queens-layout"><div className="panel queens-board-panel"><div className="queens-board" role="grid" aria-label={`${n} by ${n} N-Queens board`} style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
    {Array.from({ length:n }, (_, row) => <div role="row" className="queens-row" key={row}>{Array.from({ length:n }, (_, col) => {
      const queen = state.queens.some(q => q.row === row && q.col === col), candidate = state.candidate?.row === row && state.candidate?.col === col, conflict = state.conflicts.some(q => q.row === row && q.col === col);
      return <div key={`${row}-${col}`} role="gridcell" aria-label={`Row ${row+1}, column ${col+1}${queen ? ", queen" : ""}${candidate ? ", candidate" : ""}${conflict ? ", attacking queen" : ""}`} className={`queens-square ${(row+col)%2 ? "dark" : "light"}${candidate ? " candidate" : ""}${conflict ? " conflict" : ""}`}>{queen ? "♛" : candidate ? "×" : ""}</div>;
    })}</div>)}
  </div><p className="help">Highlighted square = candidate or removed queen · red outline = attacking queen.</p></div><aside className="panel queens-inspector"><small>SEARCH STATE</small><p aria-live="polite">{state.message}</p><dl><dt>Queens placed</dt><dd>{state.queens.length} / {n}</dd><dt>Candidate checks</dt><dd>{state.attempts}</dd><dt>Positions · row:column</dt><dd>{state.queens.map(q => `${q.row+1}:${q.col+1}`).join(" · ") || "None"}</dd><dt>Status</dt><dd>{state.complete ? state.found ? "First solution found" : "No solution" : "Searching"}</dd></dl></aside></div>
  <div className="panel dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" disabled={!pos} onClick={() => seek(pos-1)}>← Step</button><button className="primary" onClick={() => { if (pos === last) setPos(0); setPlaying(!playing); }}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={pos === last} onClick={() => seek(pos+1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5,1,2,4].map(v => <option key={v} value={v}>{v}×</option>)}</select></label><span>Event {pos} / {last}</span></div><input aria-label="Backtracking timeline" type="range" min={0} max={last} value={pos} onChange={e => seek(Number(e.target.value))}/></div></>;
}
export default function QueensLab() {
  const [draft, setDraft] = useState("4"), [n, setN] = useState(4), [error, setError] = useState("");
  return <div className="workspace queens-page"><div className="crumb"><a href="#recursion">Recursion lab</a> / N-Queens</div><div className="graph-intro"><div><small>VISUAL LAB / BACKTRACKING</small><h1>N-Queens</h1><p>Place one queen per row. When a choice blocks every continuation, undo it and explore another branch.</p></div><a className="secondary" href="#recursion">Explore recursion →</a></div>
    <form className="panel dp-input wrap" onSubmit={e => { e.preventDefault(); const x = Number(draft); if (!draft.trim() || !Number.isInteger(x) || x < 1 || x > 6) { setError("Choose an integer from 1 to 6."); return; } setError(""); setN(x); }}><label>Board size<input type="number" min="1" max="6" value={draft} onChange={e => setDraft(e.target.value)}/></label><button className="primary">Build search</button>{error && <p className="error" role="alert">{error}</p>}</form>
    <Run key={n} n={n}/><article className="graph-explain"><h2>Make a choice, then undo it</h2><p>A queen attacks along its row, column, and diagonals. This search places at most one queen in each row, so it only needs to check earlier rows for column and diagonal conflicts. A conflict prunes a branch; a dead end removes the latest queen before trying the next column.</p><p>The number of candidate configurations can grow very quickly. This educational reference stops at the first solution and caps n at 6; sizes 2 and 3 have no solution. Its simple conflict check scans the queens already placed, using O(n) recursion and board-state space.</p><details><summary>Reference pseudocode</summary><pre>{"search(row):\n  if row == n: return success\n  for col in 0..n-1:\n    if position is safe:\n      place queen\n      if search(row + 1): return success\n      remove queen\n  return failure"}</pre></details><p className="help">The board shows the reference search, not an execution trace of edited code.</p></article></div>;
}
