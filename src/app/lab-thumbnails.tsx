"use client";

/**
 * Generative miniature previews for Visual Lab cards. Each renderer draws a
 * small, concept-faithful diagram (array cells, a halving search range,
 * linked nodes, a DP grid, a call tree…) seeded deterministically from the
 * item id, so every card gets a stable, meaningful thumbnail without
 * hand-authoring hundreds of illustrations. Drawings are static by default;
 * a few elements carry class "thumbPulse" and only animate while their card
 * is hovered or focused (see reference.css), and never under reduced motion.
 */

export type ThumbKind =
  | "array"
  | "searching"
  | "sorting"
  | "linked"
  | "stack"
  | "tree"
  | "graph"
  | "dp"
  | "recursion"
  | "string"
  | "hash"
  | "math"
  | "geometry"
  | "greedy"
  | "board";

const mint = "var(--accent)";
const orange = "var(--blue)";
const neutral = "var(--line2)";
const ink = "var(--ink)";

/** Small deterministic PRNG so a given id always draws the same preview. */
function seeded(seedText: string) {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h ^= h >>> 13;
    return ((h >>> 0) % 10000) / 10000;
  };
}

function Bars({ seed, sorted = false }: { seed: string; sorted?: boolean }) {
  const rand = seeded(seed + ":bars");
  const values = Array.from({ length: 9 }, () => 0.25 + rand() * 0.75);
  if (sorted) values.sort((a, b) => a - b);
  return (
    <g>
      {values.map((v, i) => (
        <rect
          key={i}
          x={22 + i * 22}
          y={104 - v * 82}
          width="13"
          height={v * 82}
          rx="2"
          className={i === 4 ? "thumbPulse" : undefined}
          fill={i === 4 ? orange : i === 5 ? mint : neutral}
          opacity={i < 4 ? 0.85 : 1}
        />
      ))}
      <line x1="14" y1="104" x2="226" y2="104" stroke={ink} strokeWidth="1.5" opacity="0.5" />
    </g>
  );
}

function Cells({ seed, kind }: { seed: string; kind: "array" | "searching" }) {
  const rand = seeded(seed + ":cells");
  const n = 7;
  const values = Array.from({ length: n }, () => Math.floor(rand() * 80) + 10);
  const mid = 3;
  return (
    <g>
      {values.map((v, i) => {
        const activeWanted =
          kind === "searching" ? i >= 2 && i <= 4 : i >= 1 && i <= 3;
        return (
          <g key={i}>
            <rect
              x={24 + i * 28}
              y={46}
              width="24"
              height="34"
              rx="4"
              fill={i === mid && kind === "searching" ? orange : activeWanted ? mint : "var(--panel)"}
              fillOpacity={activeWanted || i === mid ? 1 : 0.55}
              stroke={neutral}
            />
            <text x={36 + i * 28} y={63} fontSize="11" fill={activeWanted || i === mid ? "#171716" : ink}>
              {v}
            </text>
            {kind === "searching" && i === 2 && (
              <text x={36 + i * 28} y={38} fontSize="10" fill={mint}>lo</text>
            )}
            {kind === "searching" && i === mid && (
              <text x={36 + i * 28} y={38} fontSize="10" fill={orange}>mid</text>
            )}
            {kind === "searching" && i === 4 && (
              <text x={36 + i * 28} y={38} fontSize="10" fill={mint}>hi</text>
            )}
          </g>
        );
      })}
      <text x="24" y="100" fontSize="10" fill={neutral}>
        {kind === "searching" ? "sorted range halves each step" : "indexed cells, one pass"}
      </text>
    </g>
  );
}

function Linked({ seed }: { seed: string }) {
  const rand = seeded(seed + ":linked");
  void rand;
  const nodes = [34, 92, 150, 208];
  return (
    <g>
      {nodes.map((x, i) => (
        <g key={x}>
          <rect x={x - 24} y={44} width="48" height="32" rx="6" fill={i === 1 ? mint : "var(--panel)"} stroke={neutral} />
          <line x1={x + 8} y1="44" x2={x + 8} y2="76" stroke={neutral} />
          <text x={x - 8} y={65} fontSize="12" fill={i === 1 ? "#171716" : ink}>{[7, 3, 9, 4][i]}</text>
          {i < nodes.length - 1 && (
            <path d={`M${x + 24} 60 H${nodes[i + 1] - 26}`} stroke={orange} strokeWidth="1.8" fill="none" markerEnd="url(#thumbArrow)" />
          )}
        </g>
      ))}
      <defs>
        <marker id="thumbArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill={orange} />
        </marker>
      </defs>
      <text x="24" y="100" fontSize="10" fill={neutral}>next pointers chain the nodes</text>
    </g>
  );
}

function Stack({ seed }: { seed: string }) {
  const rand = seeded(seed + ":stack");
  void rand;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={86 - i * 4}
          y={92 - i * 18}
          width="86"
          height="15"
          rx="3"
          fill={i === 3 ? orange : i === 2 ? mint : neutral}
          opacity={i === 3 ? 0.95 : 0.8}
          className={i === 3 ? "thumbPulse" : undefined}
        />
      ))}
      <text x="24" y="34" fontSize="11" fill={orange}>top → push / pop</text>
      <text x="24" y="108" fontSize="10" fill={neutral}>last in, first out</text>
    </g>
  );
}

function Tree({ seed }: { seed: string }) {
  const rand = seeded(seed + ":tree");
  void rand;
  const nodes: [number, number, string, boolean][] = [
    [120, 26, "8", false],
    [64, 62, "4", true],
    [176, 62, "12", false],
    [36, 98, "1", false],
    [92, 98, "6", false],
    [150, 98, "10", true],
    [204, 98, "15", false],
  ];
  const edges: [number, number][] = [
    [26, 62], [26, 62], [62, 98], [62, 98], [62, 98], [62, 98],
  ];
  void edges;
  const pairs: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
  return (
    <g>
      {pairs.map(([a, b], i) => (
        <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={neutral} strokeWidth="1.6" />
      ))}
      {nodes.map(([x, y, label, hot], i) => (
        <g key={i} className={hot ? "thumbPulse" : undefined}>
          <circle cx={x} cy={y} r="14" fill={hot ? mint : "var(--panel)"} stroke={hot ? mint : neutral} strokeWidth="1.6" />
          <text x={x} y={y + 4} fontSize="11" fill={hot ? "#171716" : ink}>{label}</text>
        </g>
      ))}
    </g>
  );
}

function Graph({ seed }: { seed: string }) {
  const rand = seeded(seed + ":graph");
  const nodes: [number, number][] = [
    [30, 32], [98, 20], [176, 36], [52, 84], [128, 92], [204, 84],
  ];
  const edges: [number, number, boolean][] = [
    [0, 1, true], [1, 2, false], [0, 3, false], [1, 4, true],
    [2, 5, false], [3, 4, false], [4, 5, true], [1, 3, false],
  ];
  void rand;
  return (
    <g>
      {edges.map(([a, b, hot], i) => (
        <line
          key={i}
          x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]}
          stroke={hot ? orange : neutral} strokeWidth={hot ? 2.2 : 1.4}
          className={hot ? "thumbPulse" : undefined}
        />
      ))}
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="11" fill={i === 1 ? mint : "var(--panel)"} stroke={neutral} strokeWidth="1.6" />
          <text x={x} y={y + 4} fontSize="10" fill={i === 1 ? "#171716" : ink}>{i}</text>
        </g>
      ))}
    </g>
  );
}

function Dp({ seed }: { seed: string }) {
  const rand = seeded(seed + ":dp");
  const hot = new Set([7, 8, 13, 14, 15]);
  return (
    <g>
      {Array.from({ length: 18 }, (_, j) => {
        const filled = j < 12 || hot.has(j);
        return (
          <rect
            key={j}
            x={34 + 30 * (j % 6)}
            y={16 + 32 * Math.floor(j / 6)}
            width="24"
            height="25"
            rx="4"
            fill={j === 15 ? orange : hot.has(j) ? mint : filled ? neutral : "var(--panel)"}
            fillOpacity={filled ? 0.9 : 0.5}
            stroke={neutral}
            className={j === 15 ? "thumbPulse" : undefined}
          />
        );
      })}
      <text x="24" y="114" fontSize="10" fill={neutral}>each cell reuses earlier cells</text>
      <title>{rand() > -1 ? "" : ""}</title>
    </g>
  );
}

function Recursion({ seed }: { seed: string }) {
  void seed;
  const nodes: [number, number, string][] = [
    [120, 22, "5"], [70, 60, "4"], [170, 60, "3"],
    [45, 98, "3"], [95, 98, "2"], [145, 98, "2"], [195, 98, "1"],
  ];
  const pairs: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
  return (
    <g>
      {pairs.map(([a, b], i) => (
        <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={neutral} strokeWidth="1.6" />
      ))}
      {nodes.map(([x, y, label], i) => (
        <g key={i} className={i === 4 ? "thumbPulse" : undefined}>
          <circle cx={x} cy={y} r="13" fill={i === 4 ? mint : "var(--panel)"} stroke={neutral} strokeWidth="1.6" />
          <text x={x} y={y + 4} fontSize="10" fill={i === 4 ? "#171716" : ink}>{label}</text>
        </g>
      ))}
    </g>
  );
}

function StringMatch({ seed }: { seed: string }) {
  const rand = seeded(seed + ":string");
  void rand;
  const word = "ABRACADABRA".split("");
  const pat = "CAD";
  return (
    <g>
      {word.map((c, i) => {
        const inPat = i >= 4 && i < 7;
        return (
          <g key={i}>
            <rect x={16 + i * 19} y={34} width="16" height="24" rx="3" fill={inPat ? mint : "var(--panel)"} stroke={inPat ? mint : neutral} />
            <text x={24 + i * 19} y={51} fontSize="11" fill={inPat ? "#171716" : ink}>{c}</text>
          </g>
        );
      })}
      {pat.split("").map((c, i) => (
        <text key={i} x={24 + (4 + i) * 19} y={80} fontSize="11" fill={orange}>{c}</text>
      ))}
      <text x="16" y="102" fontSize="10" fill={neutral}>pattern slides, prefix falls back</text>
    </g>
  );
}

function Hash({ seed }: { seed: string }) {
  const rand = seeded(seed + ":hash");
  void rand;
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={26 + i * 34} y={36} width="28" height="28" rx="4" fill={i === 2 ? mint : "var(--panel)"} stroke={neutral} />
          <text x={40 + i * 34} y={54} fontSize="10" fill={i === 2 ? "#171716" : neutral}>{i}</text>
          {i === 2 && (
            <>
              <rect x={30 + i * 34} y={74} width="22" height="16" rx="3" fill={orange} opacity="0.9" />
              <rect x={30 + i * 34} y={94} width="22" height="16" rx="3" fill={orange} opacity="0.55" />
            </>
          )}
        </g>
      ))}
      <text x="24" y="24" fontSize="10" fill={neutral}>key → bucket → collision chain</text>
    </g>
  );
}

function MathGrid({ seed }: { seed: string }) {
  const rand = seeded(seed + ":math");
  void rand;
  const primes = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  return (
    <g>
      {Array.from({ length: 30 }, (_, i) => {
        const n = i + 2;
        const hot = primes.has(n);
        return (
          <g key={i} className={n === 13 ? "thumbPulse" : undefined}>
            <circle cx={30 + (i % 10) * 20} cy={28 + Math.floor(i / 10) * 28} r="8" fill={hot ? mint : "var(--panel)"} stroke={hot ? mint : neutral} strokeWidth="1.2" />
            <text x={30 + (i % 10) * 20} y={32 + Math.floor(i / 10) * 28} fontSize="8" fill={hot ? "#171716" : ink}>{n}</text>
          </g>
        );
      })}
    </g>
  );
}

function Geometry({ seed }: { seed: string }) {
  const rand = seeded(seed + ":geometry");
  const pts: [number, number][] = Array.from({ length: 8 }, () => [
    30 + Math.floor(rand() * 180),
    18 + Math.floor(rand() * 84),
  ]);
  const hull = "M40 18 L150 14 L210 48 L196 96 L84 104 L28 70 Z";
  return (
    <g>
      <path d={hull} fill={mint} fillOpacity="0.16" stroke={mint} strokeWidth="1.6" strokeDasharray="4 3" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill={i < 3 ? orange : ink} />
      ))}
      <text x="24" y="118" fontSize="10" fill={neutral}>points, hull, orientation</text>
    </g>
  );
}

function Greedy({ seed }: { seed: string }) {
  const rand = seeded(seed + ":greedy");
  void rand;
  const spans: [number, number, boolean][] = [
    [16, 120, true], [60, 170, false], [124, 210, true], [150, 224, false],
  ];
  return (
    <g>
      {spans.map(([a, b, hot], i) => (
        <g key={i}>
          <rect x={a} y={26 + i * 20} width={b - a} height="11" rx="3" fill={hot ? mint : neutral} opacity={hot ? 1 : 0.55} className={hot && i === 2 ? "thumbPulse" : undefined} />
          <text x={a + 4} y={35 + i * 20} fontSize="8" fill={hot ? "#171716" : ink}>{hot ? "take" : "skip"}</text>
        </g>
      ))}
      <text x="24" y="114" fontSize="10" fill={neutral}>earliest finish wins</text>
    </g>
  );
}

function Board({ seed }: { seed: string }) {
  const rand = seeded(seed + ":board");
  void rand;
  const queens: [number, number][] = [[0, 1], [1, 3], [2, 0]];
  return (
    <g>
      {Array.from({ length: 16 }, (_, i) => {
        const r = Math.floor(i / 4), c = i % 4;
        const q = queens.some(([qr, qc]) => qr === r && qc === c);
        const cand = r === 2 && c === 2;
        return (
          <g key={i}>
            <rect x={76 + c * 22} y={14 + r * 22} width="20" height="20" rx="2" fill={(r + c) % 2 ? "var(--surface)" : "var(--panel)"} stroke={cand ? orange : neutral} strokeWidth={cand ? 2 : 1} />
            {q && <text x={86 + c * 22} y={30 + r * 22} fontSize="13" fill={ink}>♛</text>}
            {cand && <text x={86 + c * 22} y={30 + r * 22} fontSize="12" fill={orange}>×</text>}
          </g>
        );
      })}
      <text x="24" y="112" fontSize="10" fill={neutral}>choose · recurse · undo</text>
    </g>
  );
}

export function LabThumb({ kind, seed }: { kind: ThumbKind; seed: string }) {
  return (
    <svg
      viewBox="0 0 240 120"
      className="lab-thumb-svg"
      style={{ width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
      fill="none"
      fontFamily="monospace"
      textAnchor="middle"
      fontWeight="600"
      preserveAspectRatio="xMidYMid slice"
    >
      {kind === "sorting" && <Bars seed={seed} sorted />}
      {kind === "array" && <Cells seed={seed} kind="array" />}
      {kind === "searching" && <Cells seed={seed} kind="searching" />}
      {kind === "linked" && <Linked seed={seed} />}
      {kind === "stack" && <Stack seed={seed} />}
      {kind === "tree" && <Tree seed={seed} />}
      {kind === "graph" && <Graph seed={seed} />}
      {kind === "dp" && <Dp seed={seed} />}
      {kind === "recursion" && <Recursion seed={seed} />}
      {kind === "string" && <StringMatch seed={seed} />}
      {kind === "hash" && <Hash seed={seed} />}
      {kind === "math" && <MathGrid seed={seed} />}
      {kind === "geometry" && <Geometry seed={seed} />}
      {kind === "greedy" && <Greedy seed={seed} />}
      {kind === "board" && <Board seed={seed} />}
    </svg>
  );
}

/** Map a studio experiment `mode` to its preview illustration. */
export function thumbKindForMode(mode: string): ThumbKind {
  switch (mode) {
    case "graph": return "graph";
    case "tree": return "tree";
    case "table": return "dp";
    case "calls": return "recursion";
    case "board": return "board";
    case "geometry": return "geometry";
    case "buckets": return "hash";
    case "links": return "linked";
    case "ring": return "stack";
    case "text": return "string";
    case "memory": return "array";
    case "sequence":
    default: return "array";
  }
}

/** Map an algorithm family (or experiment category) to an illustration. */
export function thumbKindForFamily(family: string): ThumbKind {
  switch (family) {
    case "sorting": return "sorting";
    case "searching": return "searching";
    case "stack-queue": return "stack";
    case "linked-list": return "linked";
    case "tree": return "tree";
    case "graph": return "graph";
    case "dynamic-programming": return "dp";
    case "recursion": return "recursion";
    case "backtracking": return "board";
    case "hash-table": return "hash";
    case "number-theory": return "math";
    case "greedy": return "greedy";
    case "strings": return "string";
    case "geometry": return "geometry";
    case "array":
    default: return "array";
  }
}
