"use client";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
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
 * Layout ranks nodes by prerequisite depth and orders each rank with
 * barycenter sweeps to keep crossings (and therefore visual noise) low.
 */
const NODE_W = 150;
const NODE_H = 46;
const COL_GAP = 214;
const ROW_GAP = 70;
const RANK_LABELS = ["Start here", "Next", "Then", "Further", "Deeper", "Advanced"];

function wrapName(name: string): string[] {
  const words = name.replace(/\s·\s.*$/, "").split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if (line && (line + " " + w).length > 17) {
      lines.push(line);
      line = w;
    } else {
      line = line ? line + " " + w : w;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= 2) return lines;
  return [lines[0], lines[1].replace(/…$/, "") + "…"];
}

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

    const maxDepth = Math.max(0, ...depth.values());
    const ranks: string[][] = Array.from({ length: maxDepth + 1 }, () => []);
    for (const id of nodes) ranks[depth.get(id) ?? 0].push(id);
    for (const rank of ranks)
      rank.sort((a, b) => experiment(a)!.name.localeCompare(experiment(b)!.name));

    // Barycenter ordering sweeps: reorder each rank so nodes sit near the
    // average position of their neighbours in the adjacent rank.
    const positionOf = new Map<string, number>();
    const refresh = () =>
      ranks.forEach((rank) => rank.forEach((id, i) => positionOf.set(id, i)));
    refresh();
    const sweep = (rankIdxs: number[], neighbours: Map<string, string[]>) => {
      for (const r of rankIdxs) {
        const rank = ranks[r];
        const keyed = rank.map((id) => {
          const ns = (neighbours.get(id) ?? []).filter((n) => positionOf.has(n));
          const bary = ns.length
            ? ns.reduce((sum, n) => sum + positionOf.get(n)!, 0) / ns.length
            : positionOf.get(id)!;
          return { id, bary, was: positionOf.get(id)! };
        });
        keyed.sort((a, b) => a.bary - b.bary || a.was - b.was);
        ranks[r] = keyed.map((k) => k.id);
        refresh();
      }
    };
    for (let i = 0; i < 4; i++) {
      sweep(ranks.map((_, r) => r).reverse(), prereqs);
      sweep(ranks.map((_, r) => r), unlocks);
    }

    const maxRows = Math.max(1, ...ranks.map((r) => r.length));
    const pos = new Map<string, { x: number; y: number }>();
    ranks.forEach((rank, d) => {
      const totalH = (rank.length - 1) * ROW_GAP;
      rank.forEach((id, i) => {
        pos.set(id, {
          x: 24 + d * COL_GAP + NODE_W / 2,
          y: 54 + (maxRows * ROW_GAP - totalH) / 2 + i * ROW_GAP,
        });
      });
    });
    const width = 48 + (maxDepth + 1) * COL_GAP;
    const height = 84 + maxRows * ROW_GAP;
    return { edges, prereqs, unlocks, pos, ranks, width, height, nodes: [...nodes] };
  }, []);

  const [selected, setSelected] = useState<string>("dijkstra");
  const [focus, setFocus] = useState(true);
  const [query, setQuery] = useState("");
  const [zoomPct, setZoomPct] = useState(100);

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
            {graph.edges.length} curated relationships · hover or tap a topic
            to trace what leads into it and where it leads next.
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
          Focus path
        </label>
        <span className="concept-zoom" role="group" aria-label="Graph zoom">
          <button type="button" className="secondary" aria-label="Zoom out" onClick={() => setZoomPct((z) => Math.max(60, z - 20))}>−</button>
          <button type="button" className="secondary" aria-label="Zoom in" onClick={() => setZoomPct((z) => Math.min(220, z + 20))}>+</button>
          <button type="button" className="secondary" onClick={() => setZoomPct(100)}>Fit</button>
        </span>
      </div>

      <div className="concept-graph-scroll">
        <svg
          viewBox={`0 0 ${graph.width} ${graph.height}`}
          style={{ width: `${zoomPct}%`, height: "auto", minWidth: zoomPct > 100 ? undefined : "100%" }}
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
          {graph.ranks.map((rank, d) => (
            <text
              key={"rank" + d}
              x={24 + d * COL_GAP + NODE_W / 2}
              y={30}
              textAnchor="middle"
              fontSize="11"
              fontWeight="650"
              letterSpacing="1.5"
              fill="var(--dim)"
              style={{ textTransform: "uppercase" }}
            >
              {(RANK_LABELS[d] ?? "Advanced").toUpperCase()}
            </text>
          ))}
          {graph.edges.map(([a, b]) => {
            const p = graph.pos.get(a)!;
            const t = graph.pos.get(b)!;
            const hot =
              (a === selected || ancestors.has(a) || descendants.has(a)) &&
              (b === selected || ancestors.has(b) || descendants.has(b));
            const dx = Math.max(36, (t.x - NODE_W / 2 - (p.x + NODE_W / 2)) / 2);
            return (
              <path
                key={a + ">" + b}
                d={`M${p.x + NODE_W / 2} ${p.y} C ${p.x + NODE_W / 2 + dx} ${p.y}, ${t.x - NODE_W / 2 - dx} ${t.y}, ${t.x - NODE_W / 2 - 4} ${t.y}`}
                fill="none"
                stroke={focus && hot ? "var(--blue)" : "var(--line2)"}
                strokeWidth={focus && hot ? 2.4 : 1.3}
                opacity={focus ? (hot ? 1 : 0.1) : 0.75}
                markerEnd={focus && hot ? "url(#conceptArrowHot)" : "url(#conceptArrow)"}
              />
            );
          })}
          {graph.nodes.map((id) => {
            const p = graph.pos.get(id)!;
            const ex = experiment(id)!;
            const hot = id === selected;
            const lines = wrapName(ex.name);
            const matched = matches.includes(id);
            return (
              <g
                key={id}
                className={"concept-node" + (hot ? " concept-node-hot" : "")}
                opacity={isDim(id) ? 0.16 : 1}
                tabIndex={0}
                role="button"
                aria-label={`${ex.name}${hot ? ", selected" : ""}. ${ex.description}`}
                aria-pressed={hot}
                onClick={() => setSelected(id)}
                onFocus={() => setSelected(id)}
                onMouseEnter={() => setSelected(id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(id);
                  }
                }}
              >
                <rect
                  x={p.x - NODE_W / 2}
                  y={p.y - NODE_H / 2}
                  width={NODE_W}
                  height={NODE_H}
                  rx="10"
                  className="concept-node-box"
                  fill={hot ? "var(--tint)" : "var(--panel)"}
                  stroke={hot ? "var(--blue)" : matched ? "var(--brand)" : "var(--line2)"}
                  strokeWidth={hot || matched ? 2 : 1.2}
                />
                {lines.map((line, i) => (
                  <text
                    key={i}
                    x={p.x}
                    y={p.y + (lines.length === 1 ? 4 : i === 0 ? -2 : 12)}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight={hot ? 650 : 560}
                    fill="var(--ink)"
                    className="concept-node-label"
                  >
                    {line}
                  </text>
                ))}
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
