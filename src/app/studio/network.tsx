import { useState } from "react";
import type { GraphInput } from "./model";
import type { Point, State, Link } from "./events";

function treeLayout(n: number, edges: Link[]) {
  const children: number[][] = Array.from({ length: n }, () => []),
    hasParent = new Set<number>();
  for (const [u, v] of edges)
    if (u < n && v < n) {
      children[u].push(v);
      hasParent.add(v);
    }
  const points: Point[] = [];
  let leaf = 0;
  function place(i: number, d: number) {
    if (points[i]) return points[i][0];
    points[i] = [0, 0];
    const xs: number[] = children[i].map((c) => place(c, d + 1));
    points[i] = [
      xs.length ? (xs[0] + xs.at(-1)!) / 2 : 45 + leaf++ * 90,
      40 + d * 86,
    ];
    return points[i][0];
  }
  children.forEach((_, i) => {
    if (!hasParent.has(i)) place(i, 0);
  });
  children.forEach((_, i) => place(i, 0));
  return points;
}
export function Network({
  s,
  layout = "circle",
  pick,
  marks,
}: {
  s: State;
  layout?: string;
  pick?: (i: number) => void;
  /** Per-node overlap status: compute=solid, recompute=dashed, hit=dotted. */
  marks?: Map<number, string>;
}) {
  const n = s.nodes.length;
  const pts: Point[] =
    layout === "tree"
      ? treeLayout(n, s.edges)
      : s.nodes.map((_, i) => {
          const angle = (2 * Math.PI * i) / n - Math.PI / 2;
          if (layout === "grid")
            return [65 + 130 * (i % 4), 60 + 110 * Math.floor(i / 4)];
          if (layout === "geometry" && s.points[i]) {
            const pos = (dim: number) => {
              const a = s.points.map((p) => p[dim]);
              return (
                (a[i] - Math.min(...a)) /
                Math.max(1, Math.max(...a) - Math.min(...a))
              );
            };
            return [42 + 430 * pos(0), 290 - 246 * pos(1)];
          }
          return [260 + 202 * Math.cos(angle), 170 + 125 * Math.sin(angle)];
        });
  const w =
      layout === "tree" ? Math.max(430, ...pts.map((p) => p[0] + 48)) : 520,
    h = Math.max(layout === "tree" ? 160 : 335, ...pts.map((p) => p[1] + 55));
  return (
    <svg
      className="network"
      aria-label="Node and edge diagram"
      viewBox={`0 0 ${w} ${h}`}
      style={{ minWidth: w * 0.74 }}
    >
      {s.edges.map(([u, v, weight], i) => {
        if (!pts[u] || !pts[v]) return null;
        const [x, y] = pts[u],
          [a, b] = pts[v],
          l = Math.hypot(a - x, b - y) || 1,
          dx = (a - x) / l,
          dy = (b - y) / l;
        const offset =
          s.directed && s.edges.some(([p, q]) => p === v && q === u) ? 10 : 0;
        const color = s.selected.includes(i)
          ? "var(--accent)"
          : s.rejected.includes(i)
            ? "var(--danger)"
            : "var(--dim)";
        return (
          <g key={i} transform={`translate(${-dy * offset} ${dx * offset})`}>
            <line
              x1={x}
              y1={y}
              x2={a - dx * 20}
              y2={b - dy * 20}
              stroke={color}
              strokeWidth={s.selected.includes(i) ? 4 : 1.6}
              strokeDasharray={s.rejected.includes(i) ? "5 4" : ""}
            />
            {s.directed && (
              <path
                d="M0 0L-10 5V-5Z"
                fill={color}
                transform={`translate(${a - dx * 21} ${b - dy * 21}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}
              />
            )}
            {weight != null && (
              <text
                x={x + (a - x) * 0.42}
                y={y + (b - y) * 0.42}
                stroke="var(--panel)"
                strokeWidth={7}
                paintOrder="stroke"
                fill="var(--ink)"
              >
                {weight}
              </text>
            )}
          </g>
        );
      })}
      {s.nodes.map((v, i) => {
        const [x, y] = pts[i],
          color = s.current.includes(i)
            ? "var(--blue)"
            : s.visited.includes(i)
              ? "var(--accent)"
              : "var(--line2)";
        return (
          <g
            key={i}
            style={{
              transform: `translate(${x}px,${y}px)`,
              cursor: pick ? "pointer" : "default",
            }}
            onClick={() => pick?.(i)}
            role={pick ? "button" : undefined}
            tabIndex={pick ? 0 : undefined}
            onKeyDown={(e) => {
              if (pick && ["Enter", " "].includes(e.key)) {
                e.preventDefault();
                pick(i);
              }
            }}
            aria-label={"Vertex " + v}
          >
            <circle
              r="21"
              fill={s.current.includes(i) ? "var(--tint)" : "var(--surface)"}
              strokeWidth={marks?.get(i) === "recompute" ? "4" : "2.5"}
              stroke={color}
              strokeDasharray={
                marks?.get(i) === "recompute"
                  ? "7 3"
                  : marks?.get(i) === "hit"
                    ? "2 3"
                    : undefined
              }
            />
            <text fill="var(--ink)">{String(v)}</text>
            {s.labels[i] != null && (
              <text
                y="34"
                fill="var(--accent)"
                stroke="var(--panel)"
                strokeWidth={5}
                paintOrder="stroke"
              >
                {String(s.labels[i])}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
export function GraphEditor({
  g,
  change,
  selected,
  setSelected,
}: {
  g: GraphInput;
  change: (g: GraphInput) => void;
  selected: number;
  setSelected: (i: number) => void;
}) {
  const [to, setTo] = useState(1),
    [weight, setWeight] = useState("1");
  const nodes = Array.from({ length: g.n }, (_, i) => (
    <option key={i} value={i}>
      {i}
    </option>
  ));
  const from = selected < g.n ? selected : 0,
    v = to < g.n ? to : 0;
  const edge = g.edges.findIndex(
    ([a, b]) =>
      (a === from && b === v) || (!g.directed && a === v && b === from),
  );
  function remove() {
    const shift = (i: number) => (i === from ? 0 : i > from ? i - 1 : i);
    change({
      ...g,
      n: g.n - 1,
      start: shift(g.start),
      end: shift(g.end),
      edges: g.edges
        .filter(([a, b]) => a !== from && b !== from)
        .map(([a, b, w]) => [shift(a), shift(b), w!]),
    });
    setSelected(0);
  }
  return (
    <div className="netedit">
      <div className="wrap">
        <label>
          Start
          <select
            value={g.start}
            onChange={(e) => change({ ...g, start: +e.target.value })}
          >
            {nodes}
          </select>
        </label>
        <label>
          Goal
          <select
            value={g.end}
            onChange={(e) => change({ ...g, end: +e.target.value })}
          >
            {nodes}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={g.directed}
            onChange={() => change({ ...g, directed: !g.directed })}
          />{" "}
          Directed
        </label>
        <button
          className="secondary"
          disabled={g.n >= 10}
          onClick={() => change({ ...g, n: g.n + 1 })}
        >
          + Vertex
        </button>
        <button className="secondary" disabled={g.n < 2} onClick={remove}>
          Delete {from}
        </button>
      </div>
      <div className="wrap">
        <label>
          From
          <select value={from} onChange={(e) => setSelected(+e.target.value)}>
            {nodes}
          </select>
        </label>
        <label>
          To
          <select value={v} onChange={(e) => setTo(+e.target.value)}>
            {nodes}
          </select>
        </label>
        <label>
          Weight
          <input
            type="number"
            min="-99"
            max="99"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </label>
        <button
          className="secondary"
          disabled={from === v || !weight || (edge < 0 && g.edges.length >= 30)}
          onClick={() => {
            const edges = g.edges.slice();
            edges[edge < 0 ? edges.length : edge] = [from, v, +weight];
            change({ ...g, edges });
          }}
        >
          {edge < 0 ? "Add edge" : "Update edge"}
        </button>
        {edge >= 0 && (
          <button
            className="secondary"
            onClick={() =>
              change({ ...g, edges: g.edges.filter((_, i) => i !== edge) })
            }
          >
            Delete edge
          </button>
        )}
      </div>
      <div className="wrap">
        {g.edges.map(([a, b, w], i) => (
          <button
            key={i}
            onClick={() => {
              setSelected(a);
              setTo(b);
              setWeight(String(w));
            }}
          >
            {a}
            {g.directed ? "→" : "–"}
            {b} ({w})
          </button>
        ))}
        <button
          disabled={!g.edges.length}
          className="link"
          onClick={() =>
            change({
              ...g,
              edges: g.edges.map(([a, b]) => [
                a,
                b,
                1 + Math.floor(Math.random() * 9),
              ]),
            })
          }
        >
          Shuffle weights
        </button>
      </div>
    </div>
  );
}
