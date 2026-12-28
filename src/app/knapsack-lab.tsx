"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { knapsackTable, knapsackTrace, type KnapsackItem } from "./knapsack-engine";

const defaultItems: KnapsackItem[] = [
  { name: "guitar", weight: 1, value: 6 },
  { name: "laptop", weight: 3, value: 14 },
  { name: "camera", weight: 4, value: 18 },
  { name: "books", weight: 2, value: 7 },
];
const defaultCapacity = 7;

function Run({ items, capacity }: { items: KnapsackItem[]; capacity: number }) {
  const trace = useMemo(() => knapsackTrace(items, capacity), [items, capacity]);
  const [position, setPosition] = useState(0);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = trace.events.length;
  const table = useMemo(() => knapsackTable(trace, position), [trace, position]);
  const current = trace.events[position - 1];
  const inspected = selected ?? current?.cell ?? null;
  const inspectedEvent = inspected && inspected[0] > 0 ? trace.events[(inspected[0] - 1) * (capacity + 1) + inspected[1]] : undefined;
  const dependencies = inspectedEvent?.dependencies ?? [];
  useEffect(() => {
    if (!playing || position >= last) return;
    const timer = setTimeout(() => { setPosition(position + 1); setSelected(null); if (position + 1 === last) setPlaying(false); }, 300 / speed);
    return () => clearTimeout(timer);
  }, [playing, position, last, speed]);
  function seek(n: number) { setPlaying(false); setSelected(null); setPosition(Math.max(0, Math.min(last, n))); }
  const isCell = (cell: [number, number] | null | undefined, i: number, j: number) => cell?.[0] === i && cell?.[1] === j;
  const chosenNames = trace.chosen.map(i => items[i].name);
  return <>
    <div className="dp-layout">
      <div className="panel dp-table-wrap"><div className="dp-table-scroll"><table className="dp-table"><thead><tr><th scope="col">item \ cap</th>{Array.from({ length: capacity + 1 }, (_, w) => <th key={w} scope="col">{w}</th>)}</tr></thead><tbody>
        {table.map((row, i) => <tr key={i}><th scope="row">{i === 0 ? "—" : items[i - 1].name}</th>{row.map((value, w) => { const isChosenItem = i > 0 && trace.chosen.includes(i - 1); return <td key={w}><button disabled={value === null} className={(isCell(inspected, i, w) ? "selected " : "") + (dependencies.some(cell => isCell(cell, i, w)) ? "dependency " : "") + (isChosenItem && position === last && w === capacity ? "path" : "")} aria-label={`dp[${i}][${w}]: ${value === null ? "not calculated" : value}`} onClick={() => { setPlaying(false); setSelected([i, w]); }}>{value === null ? "·" : value}</button></td>; })}</tr>)}
      </tbody></table></div><p className="help">Select a computed cell to inspect the two subproblems it depends on. Blue = selected, outlined = dependency.</p></div>
      <aside className="panel dp-inspector"><small>STATE INSPECTOR</small><h2>{inspected ? `dp[${inspected[0]}][${inspected[1]}]` : "Base cases are zero"}</h2><p>{inspected ? inspected[0] === 0 ? "No items yet, so the best value is 0 for every capacity." : inspectedEvent?.explanation : "Each cell is the best value achievable with the first i items and capacity w."}</p><p className="help">{inspected && inspected[0] > 0 ? `Item: ${items[inspected[0] - 1].name} · weight ${items[inspected[0] - 1].weight} · value ${items[inspected[0] - 1].value}` : "Press play or step forward to fill the table."}</p><p><strong>Best value: </strong>{position === last ? trace.best : "Not computed yet"}</p>{position === last && <p className="help">Selected: {chosenNames.length ? chosenNames.join(", ") : "nothing fits"}. One optimal selection is reconstructed; ties can admit other selections with the same value.</p>}</aside>
    </div>
    <div className="panel dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" disabled={!position} onClick={() => seek(position - 1)}>← Step</button><button className="primary" onClick={() => { if (position === last) { setPosition(0); setSelected(null); } setPlaying(!playing); }} disabled={last === 0}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={position === last} onClick={() => seek(position + 1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5, 1, 2, 4].map(n => <option key={n} value={n}>{n}×</option>)}</select></label><span>Cell {position} / {last}</span></div><input aria-label="Knapsack timeline" type="range" min={0} max={last} value={position} onChange={e => seek(Number(e.target.value))} /></div>
  </>;
}

export default function KnapsackLab() {
  const [draftItems, setDraftItems] = useState(defaultItems.map(i => `${i.name} ${i.weight} ${i.value}`).join("\n"));
  const [draftCapacity, setDraftCapacity] = useState(String(defaultCapacity));
  const [items, setItems] = useState(defaultItems);
  const [capacity, setCapacity] = useState(defaultCapacity);
  const [error, setError] = useState("");
  function apply(e: React.FormEvent) {
    e.preventDefault();
    const cap = Number(draftCapacity);
    if (!Number.isInteger(cap) || cap < 1 || cap > 30) { setError("Capacity must be an integer from 1 to 30."); return; }
    const rows = draftItems.split("\n").map(s => s.trim()).filter(Boolean);
    if (rows.length < 1 || rows.length > 7) { setError("Use 1 to 7 items."); return; }
    const parsed: KnapsackItem[] = [];
    for (const row of rows) {
      const parts = row.split(/[\s,]+/);
      if (parts.length !== 3) { setError("Each line needs: name weight value."); return; }
      const [name, weight, value] = parts;
      const w = Number(weight), v = Number(value);
      if (!/^[a-zA-Z0-9-]{1,10}$/.test(name)) { setError(`Name “${name}” should be 1–10 letters or digits.`); return; }
      if (!Number.isInteger(w) || w < 1 || w > 30) { setError(`Weight of “${name}” must be an integer from 1 to 30.`); return; }
      if (!Number.isInteger(v) || v < 1 || v > 99) { setError(`Value of “${name}” must be an integer from 1 to 99.`); return; }
      parsed.push({ name, weight: w, value: v });
    }
    setError(""); setItems(parsed); setCapacity(cap);
  }
  return <div className="workspace dp-page"><div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Dynamic programming</div><div className="graph-intro"><div><small>VISUAL LAB / DYNAMIC PROGRAMMING</small><h1>0/1 Knapsack</h1><p>Each item is taken or left — never both. Fill the table one cell at a time and inspect the two subproblems behind every decision.</p></div><a className="secondary" href="#dp">LCS lab →</a></div>
    <form className="panel dp-input" onSubmit={apply}><small>ITEMS &amp; CAPACITY</small><p>One item per line: <code>name weight value</code>. Capacity limits the sack.</p><label>Items<textarea rows={5} value={draftItems} onChange={e => setDraftItems(e.target.value)} /></label><label>Capacity<input inputMode="numeric" value={draftCapacity} onChange={e => setDraftCapacity(e.target.value)} /></label>{error && <p role="alert" className="error">{error}</p>}<button className="primary">Apply input</button><button type="button" className="secondary" onClick={() => { setDraftItems(defaultItems.map(i => `${i.name} ${i.weight} ${i.value}`).join("\n")); setDraftCapacity(String(defaultCapacity)); setItems(defaultItems); setCapacity(defaultCapacity); setError(""); }}>Default</button></form>
    <Run key={JSON.stringify([items, capacity])} items={items} capacity={capacity} />
    <article className="graph-explain"><h2>From intuition to recurrence</h2><p>Let dp[i][w] be the best value achievable using only the first i items with capacity w. For each item you either skip it (carry dp[i−1][w] down) or take it (if it fits, dp[i−1][w−weight] + value). Because taking an item can never be combined twice, every cell looks at the row above, never the current row — that is what makes this 0/1 knapsack.</p><p>The table takes O(n·W) time and O(n·W) space, where W is the capacity. That is pseudo-polynomial: it is efficient only when W is small, which is why large-capacity knapsack is NP-hard. If only the best value is needed, two rows reduce auxiliary space to O(W); reconstructing items still needs the full table or another strategy.</p><details><summary>Reference pseudocode</summary><pre>{"for i = 1 to n:\n  for w = 0 to W:\n    skip = dp[i-1][w]\n    take = weight[i] <= w ? dp[i-1][w-weight[i]] + value[i] : -inf\n    dp[i][w] = max(skip, take)"}</pre></details><p className="help">This is a deterministic reference visualization, not a trace of edited source code.</p></article>
  </div>;
}
