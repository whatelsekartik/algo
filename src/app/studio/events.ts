// The worker is an untrusted producer. Only bounded, validated data reaches React.
export type Scalar = string | number | boolean | null;
export type Point = [number, number];
export type Link = [number, number, number?];
export type Scene = {
  values: Scalar[];
  active: number[];
  fixed: number[];
  labels: Scalar[];
  aux: Scalar[];
  nodes: Scalar[];
  edges: Link[];
  current: number[];
  visited: number[];
  selected: number[];
  rejected: number[];
  directed: boolean;
  points: Point[];
  rows: Scalar[];
  cols: Scalar[];
  board: Scalar[][];
  vars: Record<string, Scalar | Scalar[]>;
  stack: Scalar[];
  queue: Scalar[];
};
export type Cell = { at: Point; value: Scalar; deps: Point[] };
export type Step = {
  type: string;
  message: string;
  source: number;
  line: number;
  patch: Partial<Scene>;
  cell?: Cell;
};
export type State = Scene & { cells: Map<string, Cell>; event: Step };
export const initial: State = {
  values: [],
  active: [],
  fixed: [],
  labels: [],
  aux: [],
  nodes: [],
  edges: [],
  current: [],
  visited: [],
  selected: [],
  rejected: [],
  directed: false,
  points: [],
  rows: [],
  cols: [],
  board: [],
  vars: {},
  stack: [],
  queue: [],
  cells: new Map(),
  event: { type: "ready", message: "Ready", line: 0, source: 0, patch: {} },
};
const scalar = (x: unknown) =>
  x === null ||
  typeof x === "boolean" ||
  Number.isFinite(x) ||
  (typeof x === "string" && x.length <= 300);
const idx = (x: unknown) =>
  Number.isInteger(x) && Number(x) >= 0 && Number(x) < 50000;
const list = (x: unknown, rule: (v: unknown) => boolean = scalar, max = 256) =>
  Array.isArray(x) && x.length <= max && x.every(rule);
const point = (x: unknown) =>
  Array.isArray(x) && x.length === 2 && x.every(idx);
const object = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x);
export function validateSteps(raw: unknown): Step[] {
  if (!Array.isArray(raw) || raw.length > 1600)
    throw Error("Invalid or excessive trace");
  for (const s of raw) {
    if (
      !object(s) ||
      Object.keys(s).some(
        (k) =>
          !["source", "type", "line", "patch", "message", "cell"].includes(k),
      ) ||
      typeof s.type !== "string" ||
      !s.type.trim() ||
      s.type.length > 60 ||
      typeof s.message !== "string" ||
      s.message.length > 1000 ||
      !idx(s.line) ||
      !idx(s.source) ||
      !object(s.patch)
    )
      throw Error("Invalid event metadata");
    if (
      s.cell !== undefined &&
      (!object(s.cell) ||
        Object.keys(s.cell).some((k) => !["at", "value", "deps"].includes(k)) ||
        !point(s.cell.at) ||
        !scalar(s.cell.value) ||
        !list(s.cell.deps, point))
    )
      throw Error("Invalid table update");
    for (const [k, v] of Object.entries(s.patch)) {
      let ok = false;
      switch (k) {
        case "directed":
          ok = typeof v === "boolean";
          break;
        case "vars":
          ok =
            object(v) &&
            Object.keys(v).length <= 40 &&
            Object.values(v).every((x) => scalar(x) || list(x));
          break;
        case "board":
          ok = list(v, (x) => list(x, scalar, 32), 32);
          break;
        case "points":
          ok = list(
            v,
            (x) =>
              Array.isArray(x) && x.length === 2 && x.every(Number.isFinite),
          );
          break;
        case "edges":
          ok = list(
            v,
            (x) =>
              Array.isArray(x) &&
              (x.length === 2 || x.length === 3) &&
              idx(x[0]) &&
              idx(x[1]) &&
              (x.length === 2 || Number.isFinite(x[2])),
          );
          break;
        case "current":
        case "visited":
        case "active":
        case "fixed":
        case "selected":
        case "rejected":
          ok = list(v, idx);
          break;
        case "nodes":
        case "values":
        case "labels":
        case "stack":
        case "queue":
        case "rows":
        case "cols":
        case "aux":
          ok = list(v);
          break;
      }
      if (!ok) throw Error("Invalid trace field " + k);
    }
  }
  return raw;
}
export function advance(state: State, event: Step): State {
  const cells = event.cell
    ? new Map(state.cells).set(String(event.cell.at), event.cell)
    : state.cells;
  return { ...state, ...event.patch, cells, event };
}
// Replay at most stride - 1 transitions on a seek. No mutation of prior tables.
export function timeline(events: Step[], stride = 24) {
  if (!Number.isSafeInteger(stride) || stride < 1)
    throw Error("Invalid stride");
  const checkpoints = [initial];
  let state = initial;
  events.forEach((e, i) => {
    state = advance(state, e);
    if ((i + 1) % stride === 0) checkpoints.push(state);
  });
  return {
    events,
    checkpoints,
    at(position: number) {
      const n = Math.min(events.length, Math.max(0, Math.trunc(position) || 0)),
        block = Math.floor(n / stride);
      let s = checkpoints[block];
      for (let i = block * stride; i < n; i++) s = advance(s, events[i]);
      return s;
    },
  };
}
export function dependencies(state: State, key: string) {
  const found = new Set<string>(),
    todo = [key];
  while (todo.length) {
    const next = todo.pop()!;
    if (found.has(next)) continue;
    found.add(next);
    for (const d of state.cells.get(next)?.deps ?? []) todo.push(String(d));
  }
  found.delete(key);
  return found;
}
