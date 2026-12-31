import { ArrowUpRight } from "lucide-react";
import list from "./list.json";
import type { Work } from "./model";
const labs = [
  ["Binary search", "lab/binary", "Halve a sorted range", "1  3  [5]  7  9"],
  ["Bubble sort", "lab/bubble", "Swap adjacent values", "4 ⇄ 2  6  8"],
  ["Merge sort", "sorting/merge", "Combine sorted runs", "1  5 ↘ ↙ 2  4"],
  [
    "Quick sort",
    "sorting/quick",
    "Partition around a pivot",
    "2  1 │ 3 │ 5  4",
  ],
  ["Linked list", "linkedlist", "Rewire a chain", "A → B → C → ∅"],
  ["Stack & queue", "studio/deque", "Compare both ends", "→ [3  7  1] ←"],
  ["Search tree", "tree", "Follow a key", "3 ↙ 5 ↘ 8"],
  ["BFS & DFS", "graph", "Compare traversal orders", "A → {B, C} → D"],
  ["Dijkstra", "studio/dijkstra", "Relax a weighted edge", "A ─4→ B ─2→ C"],
  ["Knapsack", "studio/pack", "Inspect table dependencies", "max(3, 2 + 4)"],
];
export function PracticeLinks({ data }: { data: Work }) {
  const n = list.filter((x) => data["hs-" + x.id]).length;
  return (
    <div className="ag-short">
      <a href="#hundred">
        Top 100 · {n} solved <ArrowUpRight size={16} />
      </a>
      <a href="#hundred/saved">
        Bookmarks <ArrowUpRight size={16} />
      </a>
      <a href="#hundred/notes">
        Notes <ArrowUpRight size={16} />
      </a>
      <a href="#hundred/review">
        Review queue <ArrowUpRight size={16} />
      </a>
      <a href="#cheatsheets">
        Cheat sheets <ArrowUpRight size={16} />
      </a>
    </div>
  );
}
export function LabShelf() {
  return (
    <section>
      <div className="sectionHead row">
        <h2>Visual labs</h2>
        <a href="#algorithms">All labs →</a>
      </div>
      <div className="ag-shelf">
        {labs.map(([title, path, goal, example], n) => (
          <a key={path} href={"#" + path}>
            <Preview n={n} label={example} />
            <b>
              {title} <ArrowUpRight size={16} />
            </b>
            <span>{goal}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
function Preview({ n, label }: { n: number; label: string }) {
  const graph = n >= 6 && n <= 8,
    chain = n === 4 || n === 5;
  const coords = graph
    ? [
        [85, 18],
        [32, 61],
        [138, 61],
        [85, 78],
      ]
    : [
        [22, 45],
        [64, 45],
        [106, 45],
        [148, 45],
      ];
  const edges = graph
    ? n === 6
      ? [
          [0, 1],
          [0, 2],
        ]
      : [
          [0, 1],
          [0, 2],
          [1, 3],
          [2, 3],
        ]
    : [
        [0, 1],
        [1, 2],
        [2, 3],
      ];
  const accent = "var(--blue)",
    muted = "var(--line2)";
  return (
    <svg
      viewBox="0 0 170 96"
      aria-label={label}
      role="img"
      fill="var(--ink)"
      fontSize="12"
      textAnchor="middle"
    >
      {graph || chain ? (
        <>
          {edges.map(([u, v], i) => (
            <g key={i}>
              <line
                x1={coords[u][0]}
                y1={coords[u][1]}
                x2={coords[v][0]}
                y2={coords[v][1]}
                stroke={i % 2 ? muted : accent}
                strokeWidth={2}
              />
              {n === 8 && (
                <text
                  x={(coords[u][0] + coords[v][0]) / 2}
                  y={(coords[u][1] + coords[v][1]) / 2 - 4}
                >
                  {[4, 7, 2, 3][i]}
                </text>
              )}
            </g>
          ))}
          {coords.slice(0, n === 6 ? 3 : 4).map(([x, y], i) => (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r={13}
                fill="var(--bg)"
                stroke={i === 0 ? accent : "var(--muted)"}
              />
              <text x={x} y={y + 4}>
                {n === 6 ? [5, 3, 8][i] : n === 5 ? [3, 7, 1, 8][i] : "ABCD"[i]}
              </text>
            </g>
          ))}
          {chain && (
            <text x={85} y={80}>
              {n === 4 ? "next →" : "front       back"}
            </text>
          )}
        </>
      ) : n === 9 ? (
        Array.from({ length: 15 }, (_, i) => (
          <g
            key={i}
            transform={
              "translate(" +
              (13 + (i % 5) * 30) +
              " " +
              (8 + Math.floor(i / 5) * 27) +
              ")"
            }
          >
            <rect
              width={25}
              height={24}
              rx={4}
              fill={i === 14 ? "var(--tint)" : "var(--bg)"}
              stroke={[9, 7, 14].includes(i) ? accent : muted}
            />
            <text x={12} y={16}>
              {[0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 0, 0, 3, 4, 4][i]}
            </text>
          </g>
        ))
      ) : (
        (n === 0
          ? [1, 3, 5, 7, 9]
          : n === 2
            ? [1, 5, 2, 4]
            : n === 3
              ? [2, 1, 3, 5, 4]
              : [4, 2, 6, 8]
        ).map((v, i, arr) => {
          const x = 85 + (i - (arr.length - 1) / 2) * 29,
            y = n === 0 ? 32 : 74 - v * 6;
          return (
            <g key={i}>
              <rect
                x={x - 11}
                y={y}
                width={22}
                height={n === 0 ? 24 : 74 - y}
                rx={3}
                fill={(n === 1 ? i < 2 : i === 2) ? accent : muted}
              />
              <text
                x={x}
                y={n === 0 ? 48 : y - 5}
                fill={n === 0 && i === 2 ? "#141414" : "var(--ink)"}
              >
                {v}
              </text>
              {i === 2 && (
                <text x={85} y={90}>
                  {["mid", "swap", "merge", "pivot"][n]}
                </text>
              )}
            </g>
          );
        })
      )}
    </svg>
  );
}
