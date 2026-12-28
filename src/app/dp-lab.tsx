"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { lcsTable, lcsTrace, type Cell } from "./lcs-engine";

function Run({ a, b }: { a: string; b: string }) {
  const trace = useMemo(() => lcsTrace(a, b), [a, b]);
  const [position, setPosition] = useState(0);
  const [selected, setSelected] = useState<Cell | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = trace.events.length;
  const table = useMemo(() => lcsTable(trace, position), [trace, position]);
  const current = trace.events[position - 1];
  const inspected = selected ?? current?.cell ?? null;
  const selectedEvent = inspected && inspected[0] > 0 && inspected[1] > 0
    ? trace.events[(inspected[0] - 1) * b.length + inspected[1] - 1] : undefined;
  const dependencies = selectedEvent?.dependencies ?? [];
  useEffect(() => {
    if (!playing || position >= last) return;
    const timer = setTimeout(() => { setPosition(position + 1); setSelected(null); if (position + 1 === last) setPlaying(false); }, 700 / speed);
    return () => clearTimeout(timer);
  }, [playing, position, last, speed]);
  function seek(n: number) { setPlaying(false); setSelected(null); setPosition(Math.max(0, Math.min(last, n))); }
  const isCell = (cell: Cell | null | undefined, i: number, j: number) => cell?.[0] === i && cell?.[1] === j;
  return <>
    <div className="dp-layout">
      <div className="panel dp-table-wrap"><div className="dp-table-scroll"><table className="dp-table"><thead><tr><th scope="col">A / B</th><th scope="col">∅</th>{[...b].map((c, j) => <th key={j} scope="col">{c}</th>)}</tr></thead><tbody>
        {table.map((row, i) => <tr key={i}><th scope="row">{i ? a[i - 1] : "∅"}</th>{row.map((value, j) => <td key={j}><button disabled={value === null} className={(isCell(inspected, i, j) ? "selected " : "") + (dependencies.some(cell => isCell(cell, i, j)) ? "dependency " : "") + (position === last && trace.path.some(cell => isCell(cell, i, j)) ? "path" : "")} aria-label={`Row ${i}, column ${j}: ${value === null ? "not calculated" : value}`} onClick={() => { setPlaying(false); setSelected([i, j]); }}>{value === null ? "·" : value}</button></td>)}</tr>)}
      </tbody></table></div><p className="help">Select a computed cell to inspect its dependencies. Blue = selected, outlined = dependency{position === last ? ", underline = one reconstruction path" : ""}.</p></div>
      <aside className="panel dp-inspector"><small>STATE INSPECTOR</small><h2>{inspected ? `dp[${inspected[0]}][${inspected[1]}]` : "Start with the base cases"}</h2><p>{inspected ? selectedEvent ? selectedEvent.explanation : "One prefix is empty, so their longest common subsequence has length zero." : "Each cell stores the LCS length for the first i characters of A and the first j characters of B."}</p><p className="help">{inspected ? `Prefixes: A = “${a.slice(0, inspected[0]) || "∅"}”, B = “${b.slice(0, inspected[1]) || "∅"}”` : "Press play or step forward to fill the table."}</p><p><strong>Result: </strong>{position === last ? `${trace.result.length} · “${trace.result || "∅"}”` : "Not computed yet"}</p>{position === last && <p className="help">One valid reconstruction is shown. When choices tie, this reference moves upward; other answers can be equally valid.</p>}</aside>
    </div>
    <div className="panel dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" disabled={!position} onClick={() => seek(position - 1)}>← Step</button><button className="primary" onClick={() => { if (position === last) { setPosition(0); setSelected(null); } setPlaying(!playing); }} disabled={last === 0}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={position === last} onClick={() => seek(position + 1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5, 1, 2, 4].map(n => <option key={n} value={n}>{n}×</option>)}</select></label><span>Cell {position} / {last}</span></div><input aria-label="DP timeline" type="range" min={0} max={last} value={position} onChange={e => seek(Number(e.target.value))} /></div>
  </>;
}
export default function DpLab() {
  const [draftA, setDraftA] = useState("ABCB");
  const [draftB, setDraftB] = useState("BACB");
  const [input, setInput] = useState<[string, string]>(["ABCB", "BACB"]);
  const [error, setError] = useState("");
  function apply(e: React.FormEvent) {
    e.preventDefault();
    if (![draftA, draftB].every(v => /^[a-zA-Z0-9]{0,10}$/.test(v))) { setError("Use up to 10 letters or digits per string; empty strings are allowed."); return; }
    setError(""); setInput([draftA, draftB]);
  }
  return <div className="workspace dp-page"><div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Dynamic programming</div><div className="graph-intro"><div><small>VISUAL LAB / DYNAMIC PROGRAMMING</small><h1>Longest common subsequence</h1><p>Build the answer from smaller prefixes. Explore the recurrence, inspect each dependency, and reconstruct one result.</p></div><a className="secondary" href="#lesson/fib">Review Fibonacci →</a></div>
    <form className="panel dp-input wrap" onSubmit={apply}><label>String A<input value={draftA} onChange={e => setDraftA(e.target.value)} maxLength={10} /></label><label>String B<input value={draftB} onChange={e => setDraftB(e.target.value)} maxLength={10} /></label><button className="primary">Apply input</button><button className="secondary" type="button" onClick={() => { setDraftA("ABCB"); setDraftB("BACB"); setInput(["ABCB", "BACB"]); setError(""); }}>Default</button>{error && <p role="alert" className="error">{error}</p>}</form>
    <Run key={JSON.stringify(input)} a={input[0]} b={input[1]} />
    <article className="graph-explain"><h2>From intuition to recurrence</h2><p>A subsequence preserves order but can skip characters. Let dp[i][j] be the best length using the first i characters of A and the first j of B. If either prefix is empty, the answer is zero. When the last characters match, extend the diagonal subproblem by one. Otherwise, discard one last character and choose the better of the cell above and the cell to the left.</p><p>This table takes O(mn) time and O(mn) space for strings of lengths m and n. If only the length is needed, rolling rows reduce auxiliary space to O(min(m, n)); reconstructing a sequence requires additional information or a different strategy.</p><details><summary>Reference pseudocode</summary><pre>{"for i = 1 to m:\n  for j = 1 to n:\n    if A[i-1] == B[j-1]:\n      dp[i][j] = dp[i-1][j-1] + 1\n    else:\n      dp[i][j] = max(dp[i-1][j], dp[i][j-1])"}</pre></details><p className="help">This is a deterministic reference visualization, not a trace of edited source code.</p></article>
  </div>;
}
