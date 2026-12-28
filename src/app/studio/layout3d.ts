// Pure 2D -> 3D geometry mapping for the Studio scene toggle. No three.js
// here — these functions return plain coordinates so the mapping (table
// terrain heights, tree column positions, duplicate stacking) is unit
// testable without WebGL. The renderer (scene3d.tsx) consumes them.
import type { Link, Scalar, State } from "./events.ts";
import { dependencies } from "./events.ts";
import { canonicalKey, parseCallTag } from "./overlap.ts";

export type TerrainCell = {
  r: number;
  c: number;
  x: number;
  z: number;
  height: number;
  value: Scalar;
  active: boolean;
  ridge: boolean;
};
export type Terrain = {
  cells: TerrainCell[];
  rows: number;
  cols: number;
  maxHeight: number;
};

/** Numeric height for a cell value: booleans 1/0, null 0, strings hashed-free 0. */
export function cellHeight(v: Scalar): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (v === true) return 1;
  return 0;
}

/**
 * DP table -> stepped terrain. x = column, z = row, height scaled from the
 * cell value (normalized to [0.15, 3] so flat tables stay readable).
 * `ridge` marks the optimal backtracking path: the active cell plus its
 * transitive dependencies (the same walk the 2D Matrix inspector uses).
 */
export function tableToTerrain(s: State): Terrain | null {
  const rowLabels = s.rows.length ? s.rows : s.board.map((_, i) => i);
  const colLabels = s.cols.length
    ? s.cols
    : (s.board[0]?.map((_, j) => j) ?? []);
  const rows = rowLabels.length;
  const cols = colLabels.length;
  if (!rows || !cols) return null;
  const matrix: Scalar[][] = s.board.length
    ? s.board
    : rowLabels.map((_, i) =>
        colLabels.map((_, j) => s.cells.get([i, j].join())?.value ?? null),
      );
  const activeKey = s.event.cell?.at.join() ?? "";
  const ridge = activeKey ? dependencies(s, activeKey) : new Set<string>();
  if (activeKey) ridge.add(activeKey);
  let lo = Infinity,
    hi = -Infinity;
  for (const row of matrix)
    for (const v of row) {
      const h = cellHeight(v);
      if (h < lo) lo = h;
      if (h > hi) hi = h;
    }
  if (!Number.isFinite(lo)) {
    lo = 0;
    hi = 0;
  }
  const span = hi - lo || 1;
  const cells: TerrainCell[] = [];
  matrix.forEach((row, r) =>
    row.forEach((v, c) => {
      const key = [r, c].join();
      cells.push({
        r,
        c,
        x: c,
        z: r,
        height: 0.15 + (2.85 * (cellHeight(v) - lo)) / span,
        value: matrix[r][c] ?? null,
        active: key === activeKey,
        ridge: ridge.has(key),
      });
    }),
  );
  return { cells, rows, cols, maxHeight: 3 };
}

export type CallColumn = {
  node: number;
  label: string;
  key: string;
  x: number;
  z: number;
  /** 0 = first compute of this key; 1..n = stacked duplicates above it. */
  stack: number;
  duplicates: number;
  depth: number;
};
export type CallCity = {
  columns: CallColumn[];
  maxDepth: number;
  maxStack: number;
};

/**
 * Recursion tree -> "city" columns. x/z from the same leaf-order tree
 * layout the 2D Network uses (depth -> z), duplicates of one canonical
 * key stacked vertically (stack = occurrence index among that key), so a
 * naive exponential tree visibly piles up where the memoized one stops.
 */
export function callsToCity(
  nodes: Scalar[],
  edges: Link[],
): CallCity | null {
  const n = nodes.length;
  if (!n) return null;
  const children: number[][] = Array.from({ length: n }, () => []);
  const hasParent = new Set<number>();
  for (const [u, v] of edges)
    if (u < n && v < n && u !== v) {
      children[u].push(v);
      hasParent.add(v);
    }
  const depth = new Array<number>(n).fill(-1);
  const xs = new Array<number>(n).fill(0);
  let leaf = 0;
  const place = (i: number, d: number): number => {
    if (depth[i] >= 0) return xs[i];
    depth[i] = d;
    const cx = children[i].map((c) => place(c, d + 1));
    xs[i] = cx.length ? (cx[0] + cx[cx.length - 1]) / 2 : leaf++;
    return xs[i];
  };
  for (let i = 0; i < n; i++) if (!hasParent.has(i)) place(i, 0);
  for (let i = 0; i < n; i++) if (depth[i] < 0) place(i, 0);
  const seen = new Map<string, number>();
  const columns: CallColumn[] = nodes.map((v, i) => {
    const tag = typeof v === "string" ? v : String(v ?? "");
    const { fn, args } = parseCallTag(tag);
    const key = canonicalKey(fn, args);
    const stack = seen.get(key) ?? 0;
    seen.set(key, stack + 1);
    return {
      node: i,
      label: tag,
      key,
      x: xs[i],
      z: depth[i],
      stack,
      duplicates: 0,
      depth: depth[i],
    };
  });
  for (const col of columns) col.duplicates = (seen.get(col.key) ?? 1) - 1;
  return {
    columns,
    maxDepth: Math.max(...depth),
    maxStack: Math.max(...columns.map((c) => c.stack)),
  };
}
