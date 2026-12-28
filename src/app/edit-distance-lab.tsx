"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { editDistanceTable, editDistanceTrace, type EditCell } from "./edit-distance-engine";

const opLabel = { match: "keep", substitute: "replace", insert: "insert", delete: "delete" } as const;

function Run({ a, b }: { a: string; b: string }) {
  const trace = useMemo(() => editDistanceTrace(a, b), [a, b]);
  const [position, setPosition] = useState(0);
  const [selected, setSelected] = useState<EditCell | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.5);
  const last = trace.events.length;
  const table = useMemo(() => editDistanceTable(trace, position), [trace, position]);
  const current = trace.events[position - 1];
  const inspected = selected ?? current?.cell ?? null;
  const inspectedEvent = inspected && inspected[0] > 0 && inspected[1] > 0 ? trace.events[(inspected[0] - 1) * b.length + inspected[1] - 1] : undefined;
  const dependencies = inspectedEvent?.dependencies ?? [];
  useEffect(() => {
    if (!playing || position >= last) return;
    const timer = setTimeout(() => { setPosition(position + 1); setSelected(null); if (position + 1 === last) setPlaying(false); }, 450 / speed);
    return () => clearTimeout(timer);
  }, [playing, position, last, speed]);
  function seek(n: number) { setPlaying(false); setSelected(null); setPosition(Math.max(0, Math.min(last, n))); }
  const isCell = (cell: EditCell | null | undefined, i: number, j: number) => cell?.[0] === i && cell?.[1] === j;
  return <>
    <div className="dp-layout">
      <div className="panel dp-table-wrap"><div className="dp-table-scroll"><table className="dp-table"><thead><tr><th scope="col">A \ B</th><th scope="col">∅</th>{[...b].map((c, j) => <th key={j} scope="col">{c}</th>)}</tr></thead><tbody>
        {table.map((row, i) => <tr key={i}><th scope="row">{i ? a[i - 1] : "∅"}</th>{row.map((value, j) => <td key={j}><button disabled={value === null} className={(isCell(inspected, i, j) ? "selected " : "") + (dependencies.some(cell => isCell(cell, i, j)) ? "dependency " : "")} aria-label={`dp[${i}][${j}]: ${value === null ? "not calculated" : value}`} onClick={() => { setPlaying(false); setSelected([i, j]); }}>{value === null ? "·" : value}</button></td>)}</tr>)}
      </tbody></table></div><p className="help">Select a computed cell to inspect its dependencies. Blue = selected, outlined = dependency (diagonal / above / left).</p></div>
      <aside className="panel dp-inspector"><small>STATE INSPECTOR</small><h2>{inspected ? `dp[${inspected[0]}][${inspected[1]}] = ${table[inspected[0]][inspected[1]] ?? "?"}` : "Base cases are distances from an empty string"}</h2><p>{inspected ? inspected[0] === 0 || inspected[1] === 0 ? "One side is empty, so the distance equals the length of the other side (pure insertions or deletions)." : inspectedEvent?.explanation : "Each cell stores the edit distance between the first i characters of A and the first j characters of B."}</p><p className="help">{inspected ? `Prefixes: A = “${a.slice(0, inspected[0]) || "∅"}”, B = “${b.slice(0, inspected[1]) || "∅"}”` : "Press play or step forward to fill the table."}</p><p><strong>Distance: </strong>{position === last ? trace.distance : "Not computed yet"}</p>{position === last && <><ol className="edit-ops">{trace.operations.map((op, i) => <li key={i} className={"op-" + op.kind}><code>{opLabel[op.kind]}</code> {op.detail}</li>)}</ol><p className="help">One optimal sequence is shown. Other equally short sequences can exist (insert/delete pairs commute).</p></>}</aside>
    </div>
    <div className="panel dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" disabled={!position} onClick={() => seek(position - 1)}>← Step</button><button className="primary" onClick={() => { if (position === last) { setPosition(0); setSelected(null); } setPlaying(!playing); }} disabled={last === 0}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={position === last} onClick={() => seek(position + 1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5, 1, 1.5, 2, 4].map(n => <option key={n} value={n}>{n}×</option>)}</select></label><span>Cell {position} / {last}</span></div><input aria-label="Edit distance timeline" type="range" min={0} max={last} value={position} onChange={e => seek(Number(e.target.value))} /></div>
  </>;
}

export default function EditDistanceLab() {
  const [draftA, setDraftA] = useState("kitten");
  const [draftB, setDraftB] = useState("sitting");
  const [input, setInput] = useState<[string, string]>(["kitten", "sitting"]);
  const [error, setError] = useState("");
  function apply(e: React.FormEvent) {
    e.preventDefault();
    if (![draftA, draftB].every(v => /^[a-zA-Z0-9]{0,10}$/.test(v))) { setError("Use up to 10 letters or digits per string; empty strings are allowed."); return; }
    setError(""); setInput([draftA, draftB]);
  }
  return <div className="workspace dp-page"><div className="crumb"><a href="#dp">DP labs</a> / Edit distance</div><div className="graph-intro"><div><small>VISUAL LAB / DYNAMIC PROGRAMMING</small><h1>Edit distance (Levenshtein)</h1><p>The fewest keep/replace/insert/delete operations turning A into B — fill the table one prefix pair at a time and watch each cell choose among its three parents.</p></div><a className="secondary" href="#dp">LCS lab →</a></div>
    <form className="panel dp-input wrap" onSubmit={apply}><label>String A<input value={draftA} onChange={e => setDraftA(e.target.value)} maxLength={10} /></label><label>String B<input value={draftB} onChange={e => setDraftB(e.target.value)} maxLength={10} /></label><button className="primary">Apply input</button><button className="secondary" type="button" onClick={() => { setDraftA("kitten"); setDraftB("sitting"); setInput(["kitten", "sitting"]); setError(""); }}>Default</button>{error && <p role="alert" className="error">{error}</p>}</form>
    <Run key={JSON.stringify(input)} a={input[0]} b={input[1]} />
    <article className="graph-explain"><h2>Three parents, one minimum</h2><p>Every cell compares the last unmatched characters. If they agree, the cost is the diagonal cell. Otherwise you may substitute A’s last character (diagonal + 1), delete it (cell above + 1), or insert B’s last character (cell to the left + 1) — take the minimum. The first row and column are the pure cost of turning an empty string into the other side.</p><p>The table takes O(mn) time and space. If only the distance is needed, two rows suffice (O(min(m, n)) space); the operation list needs the parent pointers, so this lab keeps the full table. This is the same family of recurrence as LCS and 0/1 knapsack: overlapping subproblems plus optimal substructure.</p><details><summary>Reference pseudocode</summary><pre>{"for i = 1 to m:\n  for j = 1 to n:\n    if A[i-1] == B[j-1]: dp[i][j] = dp[i-1][j-1]\n    else: dp[i][j] = 1 + min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1])"}</pre></details><p className="help">This is a deterministic reference visualization, not a trace of edited source code.</p></article>
  </div>;
}
