"use client";
import { useMemo, useState } from "react";
import { algorithms, type AlgorithmFamily } from "./algorithms";

const familyNames: Record<AlgorithmFamily, string> = {
  array: "Arrays & aggregation",
  searching: "Searching",
  sorting: "Sorting",
  recursion: "Recursion & backtracking",
  "stack-queue": "Stacks & queues",
  "dynamic-programming": "Dynamic programming",
  graph: "Graphs",
  tree: "Trees",
  backtracking: "Backtracking",
  "number-theory": "Number theory",
  "hash-table": "Hash tables",
  "linked-list": "Linked lists",
  greedy: "Greedy",
};

export default function AlgorithmIndex() {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<AlgorithmFamily | "all">("all");
  const q = query.trim().toLowerCase();
  const filtered = algorithms.filter(a =>
    (family === "all" || a.family === family) &&
    (!q || `${a.name} ${a.summary} ${familyNames[a.family]} ${a.time} ${a.space}`.toLowerCase().includes(q)),
  );
  const groups = useMemo(() => {
    const map = new Map<AlgorithmFamily, typeof filtered>();
    for (const a of filtered) {
      const list = map.get(a.family) ?? [];
      list.push(a);
      map.set(a.family, list);
    }
    return [...map.entries()];
  }, [filtered]);
  return (
    <div className="workspace algorithms-page">
      <div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Algorithm index</div>
      <div className="graph-intro"><div><small>ALGORITHM INDEX</small><h1>Every executable algorithm, with receipts</h1><p>Each entry ships a deterministic reference trace in this app — its route opens the lab that actually runs it. Time and space describe the implementation that ships here, not a theoretical ideal.</p></div></div>
      <div className="vendor-filter"><input aria-label="Filter algorithms" placeholder="Filter by name, family, or complexity…" value={query} onChange={e => setQuery(e.target.value)} /><small>{filtered.length} of {algorithms.length}</small></div>
      <div className="wrap" role="group" aria-label="Algorithm family">
        <button className={family === "all" ? "primary" : "secondary"} aria-pressed={family === "all"} onClick={() => setFamily("all")}>All</button>
        {(Object.keys(familyNames) as AlgorithmFamily[]).map(f => algorithms.some(a => a.family === f) && <button key={f} className={family === f ? "primary" : "secondary"} aria-pressed={family === f} onClick={() => setFamily(f)}>{familyNames[f]}</button>)}
      </div>
      {groups.map(([f, list]) => (
        <section key={f}>
          <h2 className="vendor-category">{familyNames[f]} <small>{list.length}</small></h2>
          <div className="algorithm-grid">
            {list.map(a => (
              <a key={a.id} href={a.route} className="algorithm-card">
                <div className="algorithm-card-head"><strong>{a.name}</strong><code>{a.time}</code></div>
                <p>{a.summary}</p>
                <div className="algorithm-card-foot"><small>{a.space} space{a.stable === undefined ? "" : a.stable ? " · stable" : " · not stable"}{a.inPlace === undefined ? "" : a.inPlace ? " · in place" : ""}</small><small>reference trace →</small></div>
              </a>
            ))}
          </div>
        </section>
      ))}
      {!filtered.length && <p className="help">No algorithms match “{query}”.</p>}
      <article className="graph-explain"><h2>What “reference trace” honestly means</h2><p>Every visualization in this index executes a small deterministic engine written for the lab and steps through its events. None of these are traces of code you edited in the browser. The distinction matters: when you change the algorithm’s logic you change which engine runs, not the code inside an opaque interpreter. User-code tracing would require instrumentation of arbitrary programs; only JavaScript could ever support it through the QuickJS sandbox, and that path is not implemented.</p></article>
    </div>
  );
}
