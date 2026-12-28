"use client";
import { MotionConfig } from "motion/react";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import { useState } from "react";
import { experiments } from "./studio/registry";
import { algorithms, type AlgorithmFamily } from "./algorithms";
import { motion } from "motion/react";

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
      <div className="crumb">
        <a href="#lab/bubble">Visual Lab</a> / Algorithm index
      </div>
      <div className="graph-intro">
        <div>
          <small>ALGORITHM INDEX</small>
          <MotionConfig reducedMotion="user"><h1>Visual <PointerHighlight containerClassName="inline-block align-baseline"><span>Lab</span></PointerHighlight></h1></MotionConfig>
          <a className="link" href="#practice/patterns">Explore the Pattern lab →</a>
          <p>
            Edit a program, step through its decisions, then change the input to
            test your prediction.
          </p>
        </div>
      </div>
      {family === "All" && !q && (
        <div className="featured">
          {["dijkstra", "coins", "avl"].map((id, i) => (
            <motion.a
              key={id}
              href={"#studio/" + id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
            >
              <svg viewBox="0 0 240 98" aria-hidden="true">
                {i === 1 ? (
                  Array.from({ length: 18 }, (_, j) => (
                    <motion.rect
                      key={j}
                      x={18 + 34 * (j % 6)}
                      y={9 + 29 * Math.floor(j / 6)}
                      width={28}
                      height={23}
                      rx={4}
                      fill={
                        [0, 2, 7, 10, 15].includes(j)
                          ? "var(--accent)"
                          : j === 16
                            ? "var(--blue)"
                            : "var(--line2)"
                      }
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: j * 0.03 }}
                    />
                  ))
                ) : (
                  <>
                    <motion.path
                      d={
                        i
                          ? "M60 50L120 16L180 50M30 83L60 50L90 83M150 83L180 50L210 83"
                          : "M20 50L92 16L148 77L20 50M92 16L211 50L148 77"
                      }
                      stroke="var(--line2)"
                      strokeWidth={3}
                      fill="none"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.1, delay: 0.15, ease: "easeInOut" }}
                    />
                    {(i
                      ? [
                          [120, 16],
                          [60, 50],
                          [180, 50],
                          [30, 83],
                          [90, 83],
                          [150, 83],
                          [210, 83],
                        ]
                      : [
                          [20, 50],
                          [92, 16],
                          [148, 77],
                          [211, 50],
                        ]
                    ).map(([cx, cy], j) => (
                      <motion.circle
                        key={j}
                        cx={cx}
                        cy={cy}
                        r="10"
                        fill={j % 3 ? "var(--blue)" : "var(--accent)"}
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: 0.45 + j * 0.07 }}
                      />
                    ))}
                  </>
                )}
              </svg>
              <small>
                0{i + 1}　/　{["GRAPHS", "DYNAMIC PROGRAMMING", "TREES"][i]}
              </small>
              <strong>
                {
                  [
                    "Edit a weighted graph",
                    "Trace a dependency",
                    "Rotate an AVL tree",
                  ][i]
                }{" "}
                ↗
              </strong>
            </motion.a>
          ))}
        </div>
      )}
      <div className="vendor-filter">
        <input
          aria-label="Filter algorithms"
          placeholder="Filter by name, family, or complexity…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <small>{filtered.length + interactive.length} matches</small>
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
            ...experiments.map((x) => x.category),
            ...Object.values(familyNames),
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
      {interactive.length > 0 && (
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
      {groups.length > 0 && <h2>Guided labs</h2>}
      {groups.map(([f, list]) => (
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
      {!filtered.length && !interactive.length && (
        <p className="help">No algorithms match “{query}”.</p>
      )}
      <p>
        Reference labs play built-in traces. In editable experiments, JavaScript
        hooks record the run you select.
      </p>
    </div>
  );
}
