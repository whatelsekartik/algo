"use client";
import { useState } from "react";
import { experiments } from "./studio/registry";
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
  const [family, setFamily] = useState("All");
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState("Editable");
  const q = query.trim().toLowerCase();
  const filtered = algorithms.filter(
    (a) =>
      (family === "All" || familyNames[a.family] === family) &&
      (!q ||
        `${a.name} ${a.summary} ${familyNames[a.family]} ${a.time} ${a.space}`
          .toLowerCase()
          .includes(q)),
  );
  const groups = (() => {
    const map = new Map<AlgorithmFamily, typeof filtered>();
    for (const a of filtered) {
      const list = map.get(a.family) ?? [];
      list.push(a);
      map.set(a.family, list);
    }
    return [...map.entries()];
  })();
  const interactive = experiments.filter(
    (x) =>
      (family === "All" || x.category === family) &&
      [x.name, x.category, x.description, x.complexity.time]
        .join(" ")
        .toLowerCase()
        .includes(q),
  );
  return (
    <div className="workspace algorithms-page">
      <section className="labShowcase">
        <div><h1>Visual Lab</h1><h2>Find the shortest path</h2><p>Follow Dijkstra from A to C. Each edge shows its cost.</p><a className="primary" href="#studio/dijkstra">Open graph editor →</a></div>
        <div className="labSpecimen"><svg viewBox="0 0 360 155" role="img" aria-label="Weighted graph. A to B costs 2, B to C costs 1, A to C costs 6.">
          <path d="M50 110 L180 35 L310 110 Z" fill="none" stroke="var(--line2)" strokeWidth="3"/>
          <path d={step===0?"":step===1?"M50 110 L180 35":"M50 110 L180 35 L310 110"} fill="none" stroke="var(--accent)" strokeWidth="4"/>
          {[[110,59,2],[250,59,1],[180,133,6]].map(([x,y,n])=><text key={n} x={x} y={y} textAnchor="middle" fill="var(--muted)">{n}</text>)}
          {["A","B","C"].map((v,i)=><g key={v} transform={`translate(${50+130*i} ${i===1?35:110})`}><circle r="20" fill={step===i?"var(--blue)":"var(--panel)"} stroke="var(--accent)"/><text textAnchor="middle" dy="5" fill={step===i?"var(--bg)":"var(--ink)"}>{v}</text></g>)}
        </svg><div className="labStep"><span aria-live="polite">{["A costs 0. Its neighbors are B (2) and C (6).","Visit B at 2. Going through B lowers C from 6 to 3.","Visit C at 3. The shortest path is A → B → C."][step]}</span><button className="secondary" onClick={()=>setStep((step+1)%3)}>{step===2?"Restart":"Next step"} ↻</button></div></div>
      </section>
      <div className="labShelf"><h2>Experiment catalog</h2><a href="#practice/patterns">Pattern lab →</a></div>
      <div className="wrap">{["Editable","Guided"].map(m=><button key={m} aria-pressed={m===mode} className={m===mode?"primary":"secondary"} onClick={()=>{setMode(m);setFamily("All")}}>{m} · {m==="Editable"?experiments.length:algorithms.length}</button>)}</div>
      <div className="vendor-filter">
        <input
          aria-label="Filter algorithms"
          placeholder="Filter by name, family, or complexity…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <small>{mode==="Editable"?interactive.length:filtered.length} matches</small>
      </div>
      <details className="familyPicker"><summary>Algorithm family · {family}</summary>
      <div
        className="wrap catalogFilter"
        role="group"
        aria-label="Algorithm family"
      >
        {[
          "All",
          ...new Set([
            ...(mode==="Editable"?experiments.map((x) => x.category):[]),
            ...(mode==="Guided"?Object.values(familyNames):[]),
          ]),
        ].map((f) => (
          <button
            key={f}
            className={family === f ? "primary" : "secondary"}
            aria-pressed={family === f}
            onClick={() => setFamily(f)}
          >
            {f}
          </button>
        ))}
      </div>
</details>
      {mode==="Editable" && interactive.length > 0 && (
        <section className="experimentList">
          <h2>Editable experiments</h2>
          {[...new Set(interactive.map((x) => x.category))].map((c) => (
            <details
              key={c}
              className="challengeGroup"
              open={!!q || family !== "All"}
            >
              <summary>
                {c} · {interactive.filter((x) => x.category === c).length}
              </summary>
              <div className="list">
                {interactive
                  .filter((x) => x.category === c)
                  .map((x) => (
                    <a key={x.id} href={"#studio/" + x.id}>
                      <span className="grow">
                        {x.name}
                        <small>{x.description}</small>
                      </span>
                      <code>{x.complexity.time}</code> →
                    </a>
                  ))}
              </div>
            </details>
          ))}
        </section>
      )}
      {mode==="Guided" && groups.length > 0 && <h2>Guided labs</h2>}
      {mode==="Guided" && groups.map(([f, list]) => (
        <section key={f}>
          <h2 className="vendor-category">
            {familyNames[f]} <small>{list.length}</small>
          </h2>
          <div className="algorithm-grid">
            {list.map((a) => (
              <a
                key={a.id}
                href={a.route === "#sorting" ? a.route + "/" + a.id : a.route}
                className="algorithm-card"
              >
                <div className="algorithm-card-head">
                  <strong>{a.name}</strong>
                  <code>{a.time}</code>
                </div>
                <p>{a.summary}</p>
                <div className="algorithm-card-foot">
                  <small>
                    {a.space} space
                    {a.stable === undefined
                      ? ""
                      : a.stable
                        ? " · stable"
                        : " · not stable"}
                    {a.inPlace === undefined
                      ? ""
                      : a.inPlace
                        ? " · in place"
                        : ""}
                  </small>
                  <small>reference trace →</small>
                </div>
              </a>
            ))}
          </div>
        </section>
      ))}
      {(mode==="Editable"?!interactive.length:!filtered.length) && (
        <p className="help">No algorithms match “{query}”.</p>
      )}
      <p>
        Reference labs play built-in traces. In editable experiments, JavaScript
        hooks record the run you select.
      </p>
    </div>
  );
}
