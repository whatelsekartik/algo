import { validateFields, type View } from "./packs/define.ts";
import type { Link } from "./events.ts";
export type GraphInput = {
  n: number;
  edges: Link[];
  directed: boolean;
  start: number;
  end: number;
};
export const sampleGraph: GraphInput = {
  n: 6,
  start: 0,
  end: 5,
  directed: false,
  edges: [
    [0, 1, 4],
    [0, 2, 2],
    [1, 3, 5],
    [2, 1, 1],
    [2, 4, 6],
    [3, 5, 2],
    [4, 5, 1],
    [1, 4, 3],
  ],
};
export type Mode =
  | "graph"
  | "tree"
  | "table"
  | "sequence"
  | "calls"
  | "ring"
  | "board"
  | "memory"
  | "text"
  | "geometry"
  | "buckets"
  | "links";
export type Example = { input: unknown; expected: unknown };
export type Experiment = {
  view?: View;
  fields?: string;
  id: string;
  name: string;
  category: string;
  difficulty: string;
  mode: Mode;
  prerequisites: string[];
  related: string[];
  description: string;
  mechanics: string;
  pitfall: string;
  task: string;
  complexity: { time: string; space: string; best?: string; average?: string };
  pseudocode: string[];
  code: string;
  examples: Example[];
  format: string;
};
export function define(
  category: string,
  mode: Mode,
  prerequisite: string,
  format: string,
) {
  return (
    id: string,
    name: string,
    time: string,
    space: string,
    description: string,
    mechanics: string,
    pitfall: string,
    task: string,
    lines: string,
    code: string,
    ...examples: [unknown, unknown][]
  ): Experiment => ({
    id,
    name,
    category,
    mode,
    difficulty: ["graph", "table", "geometry", "tree"].includes(mode)
      ? "Advanced"
      : "Intermediate",
    prerequisites: prerequisite.split(" "),
    related: [],
    description,
    mechanics,
    pitfall,
    task,
    complexity: { time, space },
    pseudocode: lines.split("|"),
    code: code.trim(),
    examples: examples.map(([input, expected]) => ({ input, expected })),
    format,
  });
}
export function parseInput(item: Experiment, text: string) {
  if (text.length > 4096) throw Error("Use at most 4096 characters.");
  const value = JSON.parse(text);
  function bounded(x: unknown, depth = 0): boolean {
    if (depth > 6) return false;
    if (Array.isArray(x))
      return x.length <= 100 && x.every((v) => bounded(v, depth + 1));
    if (x && typeof x === "object")
      return Object.values(x).every((v) => bounded(v, depth + 1));
    return (
      x === null ||
      typeof x === "boolean" ||
      (typeof x === "string" && x.length <= 120) ||
      (typeof x === "number" &&
        Number.isSafeInteger(x) &&
        Math.abs(x) <= 1000000)
    );
  }
  if (!bounded(value))
    throw Error(
      "Use small integers within ±1,000,000 and arrays up to 100 entries.",
    );
  if (
    item.id === "p-word" &&
    (!Array.isArray(value?.rows) ||
      !value.rows.length ||
      value.rows.some((v: unknown) => typeof v !== "string") ||
      typeof value.word !== "string" ||
      !value.word.length ||
      value.word.length > 64 ||
      /[^ -~]/.test(value.word + value.rows.join("")))
  )
    throw Error(item.format);
  if (item.fields) validateFields(item.fields, value);
  const example = item.examples[0].input;
  if (
    typeof value !== typeof example ||
    Array.isArray(value) !== Array.isArray(example) ||
    value === null
  )
    throw Error(item.format);
  if (example && typeof example === "object" && !Array.isArray(example)) {
    for (const [k, v] of Object.entries(example)) {
      if (k === "change" || k === "search" || k === "remove") continue;
      if (
        !Object.hasOwn(value, k) ||
        typeof value[k] !== typeof v ||
        Array.isArray(value[k]) !== Array.isArray(v)
      )
        throw Error("Check field " + k + ". " + item.format);
    }
  }
  if (
    item.category === "Searching" &&
    item.id !== "answer" &&
    value.a.some((x: number, i: number) => i && x < value.a[i - 1])
  )
    throw Error(
      "Sorted input is required. A discarded half may contain the target otherwise.",
    );
  if (item.mode === "text" && /[^\x20-\x7e]/.test(text))
    throw Error("Use ASCII characters.");
  if (["treap", "redblack", "huffman"].includes(item.id) && value.length > 16)
    throw Error("Use up to 16 entries.");
  if (
    ["lca", "heavy", "treedp"].includes(item.id) &&
    [value.u, value.v].some(
      (v) => !Number.isInteger(v) || v < 0 || v >= value.parent.length,
    )
  )
    throw Error("Select valid vertices.");
  if (
    item.id === "lazy" &&
    [...value.updates, value.query].some(
      (row) =>
        !Array.isArray(row) ||
        !Number.isInteger(row[0]) ||
        !Number.isInteger(row[1]) ||
        row[0] < 0 ||
        row[1] < row[0] ||
        row[1] >= value.a.length,
    )
  )
    throw Error("Invalid interval.");
  if (
    item.id === "jobs" &&
    value.some((v: number[]) => !Array.isArray(v) || v[0] < 1 || v[1] < 0)
  )
    throw Error("Deadlines start at 1 and profits must be nonnegative.");

  if (item.mode === "graph") {
    const { n, start, end, edges, directed } = value as GraphInput;
    const valid = (i: number) => Number.isInteger(i) && i >= 0 && i < n;
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      n > 10 ||
      !valid(start) ||
      !valid(end) ||
      typeof directed !== "boolean" ||
      !Array.isArray(edges) ||
      edges.length > 30 ||
      edges.some(
        (e) =>
          !Array.isArray(e) ||
          e.length !== 3 ||
          !valid(e[0]) ||
          !valid(e[1]) ||
          e[0] === e[1] ||
          !Number.isInteger(e[2]) ||
          Math.abs(e[2]!) > 99,
      )
    )
      throw Error(
        "Use 1–10 vertices and up to 30 edges between distinct vertices with integer weights from −99 to 99.",
      );
    if (
      new Set(
        edges.map(([u, v]) =>
          directed ? [u, v].join() : [Math.min(u, v), Math.max(u, v)].join(),
        ),
      ).size !== edges.length
    )
      throw Error("Remove duplicate edges first.");
  }
  return value;
}
