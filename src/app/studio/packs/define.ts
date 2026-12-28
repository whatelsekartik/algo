import type { Experiment, Mode } from "../model.ts";
export const families = [
  "Two pointers",
  "Fast & slow pointers",
  "Sliding window",
  "Merge intervals",
  "Cyclic sort",
  "In-place list reversal",
  "Stack",
  "Monotonic stack",
  "Hash maps",
  "Tree BFS",
  "Tree DFS",
  "Graphs",
  "Islands",
  "Two heaps",
  "Subsets",
  "Modified binary search",
  "Bitwise XOR",
  "Top K",
  "K-way merge",
  "Greedy",
  "0/1 knapsack",
  "Backtracking",
  "Trie",
  "Topological sort",
  "Union find",
  "Ordered set",
  "Multi-threading",
  "Miscellaneous",
  "Prefix sums",
  "Queue",
] as const;
export type View = "strip" | "buffer" | "chain" | "canvas" | "recursion";
export const views: Record<View, string> = {
  strip: "Array & pointers",
  buffer: "Linear buffer",
  chain: "Node links",
  canvas: "Grid, tree & graph",
  recursion: "Calls & DP",
};
export type Pack = Experiment & { view: View; fields?: string };
const ints = (v: unknown): v is number[] =>
  Array.isArray(v) &&
  v.length <= 24 &&
  v.every((x) => Number.isInteger(x) && Math.abs(x) <= 999);
const sorted = (v: unknown) =>
  ints(v) && v.every((x, i) => !i || x >= v[i - 1]);
const word = (v: unknown) => typeof v === "string" && /^[ -~]{0,32}$/.test(v);
const types: Record<string, [string, (x: unknown) => boolean]> = {
  nums: ["≤24 integers", ints],
  sorted: ["≤24 sorted integers", sorted],
  pos: ["≤24 positive integers", (x) => ints(x) && x.every((v) => v > 0)],
  small: ["≤9 integers", (x) => ints(x) && x.length <= 9],
  tree: ["≤15 values, complete level order", (x) => ints(x) && x.length <= 15],
  text: ["≤32 printable ASCII characters", word],
  words: [
    "≤12 nonempty ASCII words, ≤48 characters total",
    (x) =>
      Array.isArray(x) &&
      x.length <= 12 &&
      x.every((w) => word(w) && !!w) &&
      x.join("").length <= 48,
  ],
  num: [
    "integer ±1000000",
    (x) => Number.isSafeInteger(x) && Math.abs(Number(x)) <= 1000000,
  ],
  k: ["1–24", (x) => Number.isInteger(x) && Number(x) > 0 && Number(x) <= 24],
  count: [
    "0–24",
    (x) => Number.isInteger(x) && Number(x) >= 0 && Number(x) <= 24,
  ],
  pairs: [
    "≤16 integer pairs",
    (x) =>
      Array.isArray(x) &&
      x.length <= 16 &&
      x.every((p) => ints(p) && p.length === 2),
  ],
  grid: [
    "1–7 × 1–7 integer matrix",
    (x) =>
      Array.isArray(x) &&
      x.length >= 1 &&
      x.length <= 7 &&
      x.every(
        (row) =>
          ints(row) &&
          row.length > 0 &&
          row.length <= 7 &&
          row.length === x[0].length,
      ),
  ],
  lists: [
    "≤8 sorted lists, ≤36 items total",
    (x) =>
      Array.isArray(x) &&
      x.length <= 8 &&
      x.every(sorted) &&
      x.flat().length <= 36,
  ],
};
const fieldsOf = (fields: string) =>
  fields.split(" ").map((pair) => pair.split(":"));
export function validateFields(fields: string, x: unknown) {
  const parts = fieldsOf(fields);
  if (
    !x ||
    typeof x !== "object" ||
    Array.isArray(x) ||
    Object.keys(x).length !== parts.length
  )
    throw Error("Expected exactly " + parts.map((p) => p[0]).join(", "));
  for (const [key, type] of parts)
    if (
      !Object.hasOwn(x, key) ||
      !types[type][1]((x as Record<string, unknown>)[key])
    )
      throw Error(
        key +
          " requires " +
          types[type][0] +
          ". Array elements must be integers within ±999.",
      );
}
export type Cases = [unknown[], unknown[], unknown[], ...unknown[][]];
export function family(
  section: number,
  view: View,
  fields: string,
  mode: Mode = "sequence",
  setup = "",
) {
  return (
    id: string,
    name: string,
    description: string,
    mechanics: string,
    time: string,
    body: string,
    cases: Cases,
    override = fields,
    space = "O(n)",
  ): Pack => {
    const parts = fieldsOf(override),
      first = parts[0][0],
      names = parts.map(([key]) => key);
    const values =
      parts[0][1] === "text"
        ? "[..." + first + "]"
        : ["nums", "tree", "small", "pos", "sorted"].includes(parts[0][1])
          ? first
          : parts[0][1] === "pairs" ||
              parts[0][1] === "lists" ||
              parts[0][1] === "words"
            ? first + ".map(String)"
            : "[]";
    const start =
      parts[0][1] === "grid"
        ? "board: " + first
        : mode === "tree" && parts[0][1] === "tree"
          ? "nodes: " +
            first +
            ",edges: " +
            first +
            ".slice(1).map((_,i)=>[i>>1,i+1])"
          : "values: " + values;
    const examples = cases.map((row) => {
      if (row.length !== parts.length + 1) throw Error("Example shape: " + id);
      const input = Object.fromEntries(names.map((key, i) => [key, row[i]]));
      validateFields(override, input);
      return { input, expected: row.at(-1) };
    });
    const code = `function solve({${names.join(", ")}}) {
  trace("start", "Read the input", {${start}}, 1)
  function compute() {
${(setup + "\n" + body)
  .trim()
  .split("\n")
  .map((l) => "    " + l)
  .join("\n")}
  }
  const result = compute()
  trace("complete", "Return " + JSON.stringify(result).slice(0,110), {}, 3)
  return result
}`;
    return {
      id: "p-" + id,
      view,
      fields: override,
      name,
      category: families[section - 1],
      description,
      mechanics,
      examples,
      mode,
      code,
      format:
        parts.map(([key, type]) => key + " · " + types[type][0]).join(". ") +
        ". Integer array elements within ±999.",
      difficulty:
        time.includes("²") || view === "recursion"
          ? "Advanced"
          : "Intermediate",
      complexity: { time, space },
      task:
        "Trace " +
        JSON.stringify(examples[1].input) +
        " by hand. Which step changes the answer?",
      pitfall:
        "Check the boundary case " +
        JSON.stringify(examples[2].input) +
        " → " +
        JSON.stringify(examples[2].expected) +
        ". " +
        mechanics,
      prerequisites: ["#patterns"],
      related: [],
      pseudocode: ["Read the input", mechanics, "Return the answer"],
    };
  };
}
