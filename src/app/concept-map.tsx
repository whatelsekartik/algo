"use client";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import { Dependencies } from "./progression";
import { useMemo, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { conceptGroups } from "./concept-map-data";
import { allExperiments as experiments, experiment } from "./studio/registry";
import { Search } from "lucide-react";

/**
 * Explorable prerequisite graph built from the registry's real
 * `prerequisites` metadata: an arrow A → B means "B lists A as a
 * prerequisite". Only experiments connected by at least one such edge are
 * drawn, so every node and arrow corresponds to curated curriculum data.
 */
function ConceptGraph() {
  const graph = useMemo(() => {
    const edges: [string, string][] = [];
    const nodes = new Set<string>();
    for (const x of experiments) {
      for (const p of x.prerequisites ?? []) {
        if (!p.startsWith("#studio/")) continue;
        const from = p.slice("#studio/".length);
        if (!experiment(from)) continue;
        edges.push([from, x.id]);
        nodes.add(from);
        nodes.add(x.id);
      }
    }
    const prereqs = new Map<string, string[]>();
    const unlocks = new Map<string, string[]>();
    for (const [a, b] of edges) {
      prereqs.set(b, [...(prereqs.get(b) ?? []), a]);
      unlocks.set(a, [...(unlocks.get(a) ?? []), b]);
    }
    const depth = new Map<string, number>();
    const depthOf = (id: string, seen: Set<string>): number => {
      const memo = depth.get(id);
      if (memo !== undefined) return memo;
      if (seen.has(id)) return 0;
      seen.add(id);
      const parents = prereqs.get(id) ?? [];
      const value = parents.length
        ? 1 + Math.max(...parents.map((p) => depthOf(p, seen)))
        : 0;
      depth.set(id, value);
      return value;
    };
    for (const id of nodes) depthOf(id, new Set());
    const columns = new Map<number, string[]>();
    for (const id of nodes) {
      const d = depth.get(id) ?? 0;
      columns.set(d, [...(columns.get(d) ?? []), id]);
    }
    const pos = new Map<string, { x: number; y: number }>();
    const maxRows = Math.max(1, ...[...columns.values()].map((c) => c.length));
    for (const [d, ids] of columns) {
      ids.sort((a, b) => experiment(a)!.name.localeCompare(experiment(b)!.name));
      ids.forEach((id, i) => {
        pos.set(id, {
          x: 96 + d * 196,
          y: 56 + (i * (maxRows * 56)) / Math.max(1, ids.length) + 28,
        });
      });
    }
    const width = 120 + (Math.max(0, ...depth.values()) + 1) * 196;
    const height = 56 + maxRows * 56 + 34;
    return { edges, prereqs, unlocks, pos, width, height, nodes: [...nodes] };
  }, []);

  const [selected, setSelected] = useState<string>("dijkstra");
  const [focus, setFocus] = useState(true);
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState(1);

  const item = experiment(selected);
  const ancestors = useMemo(() => {
    const seen = new Set<string>();
    const walk = (id: string) => {
      for (const p of graph.prereqs.get(id) ?? [])
        if (!seen.has(p)) {
          seen.add(p);
          walk(p);
        }
    };
    walk(selected);
    return seen;
  }, [selected, graph]);
  const descendants = useMemo(() => {
    const seen = new Set<string>();
    const walk = (id: string) => {
      for (const p of graph.unlocks.get(id) ?? [])
        if (!seen.has(p)) {
          seen.add(p);
          walk(p);
        }
    };
    walk(selected);
    return seen;
  }, [selected, graph]);

  const q = query.trim().toLowerCase();
  const matches = q
    ? graph.nodes.filter((id) =>
        experiment(id)!.name.toLowerCase().includes(q),
      )
    : [];

  const isDim = (id: string) =>
    focus &&
    id !== selected &&
    !ancestors.has(id) &&
    !descendants.has(id);

  return (
    <section className="panel concept-graph" aria-labelledby="concept-graph-title">
      <div className="wrap concept-graph-tools">
        <div className="grow">
          <h2 id="concept-graph-title">Prerequisite graph</h2>
          <p className="help">
            Arrows follow the curated prerequisite metadata in the Visual Lab
            registry — {graph.edges.length} relationships between{" "}
            {graph.nodes.length} experiments.
          </p>
        </div>
        <label className="concept-search">
          <Search size={15} aria-hidden="true" />
          <input
            aria-label="Search concepts in the graph"
            placeholder="Search concepts…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches[0]) setSelected(matches[0]);
            }}
          />
        </label>
        <label className="concept-focus">
          <input
            type="checkbox"
            checked={focus}
            onChange={(e) => setFocus(e.target.checked)}
          />
          Focus dependencies
        </label>
        <span className="concept-zoom" role="group" aria-label="Graph zoom">
          <button type="button" className="secondary" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.55, +(z - 0.15).toFixed(2)))}>−</button>
          <button type="button" className="secondary" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}>+</button>
          <button type="button" className="secondary" onClick={() => setZoom(1)}>Fit</button>
        </span>
      </div>

      <div className="concept-graph-scroll">
        <svg
          viewBox={`0 0 ${graph.width} ${graph.height}`}
          width={graph.width * zoom}
          height={graph.height * zoom}
          role="group"
          aria-label="Prerequisite graph of experiments"
          className="concept-svg"
        >
          <defs>
            <marker id="conceptArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="var(--dim)" />
            </marker>
            <marker id="conceptArrowHot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="var(--blue)" />
            </marker>
          </defs>
          {graph.edges.map(([a, b]) => {
            const p = graph.pos.get(a)!;
            const t = graph.pos.get(b)!;
            const hot =
              (a === selected || ancestors.has(a) || descendants.has(a)) &&
              (b === selected || ancestors.has(b) || descendants.has(b));
            const midX = (p.x + t.x) / 2;
            return (
              <path
                key={a + ">" + b}
                d={`M${p.x + 52} ${p.y} C ${midX} ${p.y}, ${midX} ${t.y}, ${t.x - 54} ${t.y}`}
                fill="none"
                stroke={focus && hot ? "var(--blue)" : "var(--line2)"}
                strokeWidth={focus && hot ? 2.2 : 1.4}
                opacity={focus && !hot ? 0.35 : 1}
                markerEnd={focus && hot ? "url(#conceptArrowHot)" : "url(#conceptArrow)"}
              />
            );
          })}
          {graph.nodes.map((id) => {
            const p = graph.pos.get(id)!;
            const ex = experiment(id)!;
            const hot = id === selected;
            const related = ancestors.has(id) || descendants.has(id);
            return (
              <g
                key={id}
                className={"concept-node" + (hot ? " concept-node-hot" : "")}
                opacity={isDim(id) ? 0.38 : 1}
                tabIndex={0}
                role="button"
                aria-label={`${ex.name}${hot ? ", selected" : ""}. ${ex.description}`}
                aria-pressed={hot}
                onClick={() => setSelected(id)}
                onFocus={() => setSelected(id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(id);
                  }
                }}
              >
                <rect
                  x={p.x - 52}
                  y={p.y - 20}
                  width="104"
                  height="40"
                  rx="8"
                  className="concept-node-box"
                  fill={hot ? "var(--tint)" : "var(--panel)"}
                  stroke={hot ? "var(--blue)" : matches.includes(id) ? "var(--brand)" : "var(--line2)"}
                  strokeWidth={hot || matches.includes(id) ? 2 : 1.2}
                />
                <text x={p.x} y={p.y + 1} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--ink)" className="concept-node-label">
                  {ex.name.length > 18 ? ex.name.slice(0, 17) + "…" : ex.name}
                </text>
                <text x={p.x} y={p.y + 15} textAnchor="middle" fontSize="9.5" fill="var(--dim)">
                  {ex.complexity.time}
                  {related && !hot ? " · linked" : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {item && (
        <div className="concept-detail">
          <div className="grow">
            <small>
              {item.category} · {item.complexity.time} time ·{" "}
              {item.complexity.space} space
            </small>
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <p className="help">{item.mechanics}</p>
          </div>
          <div className="concept-detail-links">
            <p>
              <strong>Prerequisites:</strong>{" "}
              {(graph.prereqs.get(selected) ?? []).length
                ? (graph.prereqs.get(selected) ?? []).map((p) => experiment(p)!.name).join(", ")
                : "none in the graph"}
              {item.prerequisites
                .filter((p) => !p.startsWith("#studio/"))
                .map((p, i) => (
                  <span key={p}>
                    {i === 0 && (graph.prereqs.get(selected)?.length ? "; also " : "")}
                    <a href={p}> {p.replace("#", "")}</a>
                  </span>
                ))}
            </p>
            <p>
              <strong>Unlocks:</strong>{" "}
              {(graph.unlocks.get(selected) ?? []).length
                ? (graph.unlocks.get(selected) ?? []).map((p) => experiment(p)!.name).join(", ")
                : "—"}
            </p>
            <div className="wrap">
              <a className="primary" href={"#studio/" + selected}>
                Open experiment →
              </a>
              <a className="secondary" href={"#challenge/" + selected}>
                Coding challenge
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function ConceptMap() {
  const [selected, setSelected] = useState(conceptGroups[0].id);
  const group =
    conceptGroups.find((g) => g.id === selected) ?? conceptGroups[0];
  return (
    <MotionConfig reducedMotion="user">
    <div className="workspace concept-page">
      <div className="crumb">
        <a href="#learn">Curriculum</a> / Concept map
      </div>
      <div className="graph-intro">
        <div>
          <small>DISCOVERY / CONCEPT MAP</small>
          <h1>See how ideas <PointerHighlight containerClassName="inline-block align-baseline"><span>connect.</span></PointerHighlight></h1>
          <p>
            Explore suggested connections among existing lessons, reference
            visualizers and practice. These are study routes, not mandatory
            prerequisites.
          </p>
        </div>
        <a className="secondary" href="#learn">
          All curriculum →
        </a>
      </div>
      <ConceptGraph />
      <Dependencies />
      <nav aria-label="Concept map topics" className="concept-topics">
        {conceptGroups.map((g) => (
          <button
            key={g.id}
            className={selected === g.id ? "primary" : "secondary"}
            aria-pressed={selected === g.id}
            onClick={() => setSelected(g.id)}
          >
            {g.title}
          </button>
        ))}
      </nav>
      <section
        className="panel concept-section"
        aria-labelledby="concept-title"
      >
        <small>SELECTED TOPIC</small>
        <h2 id="concept-title">{group.title}</h2>
        <p>{group.description}</p>
        <motion.ol
          key={group.id}
          className="concept-links"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } },
          }}
        >
          {group.links.map((link, i) => (
            <motion.li
              key={link.href}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.4, ease: "easeOut" },
                },
              }}
            >
              <span className="concept-number" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <a href={link.href}>{link.label} →</a>
                <p>{link.relationship}</p>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </section>
      <p className="help">
        Links point to material currently available in this demo; ordering is a
        suggestion and does not measure your progress.
      </p>
    </div>
    </MotionConfig>
  );
}
