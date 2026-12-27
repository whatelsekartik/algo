/**
 * Guided reference catalog. Entries describe the initial reference playback.
 * Separate learner runs come from QuickJS hooks in programs.ts and are labeled
 * at playback. The editable experiment catalog lives in studio/registry.ts.
 * - `route` is the in-app hash route of the lab. The test suite checks that
 *   every route is wired in page.tsx, so adding an entry without wiring fails CI.
 * - Complexity strings describe THE implementation that ships here, not the
 *   theoretical best possible variant.
 */
export type AlgorithmFamily =
  | "array"
  | "searching"
  | "sorting"
  | "recursion"
  | "stack-queue"
  | "dynamic-programming"
  | "graph"
  | "tree"
  | "backtracking"
  | "number-theory"
  | "hash-table"
  | "linked-list"
  | "greedy";

export type AlgorithmDefinition = {
  id: string;
  name: string;
  family: AlgorithmFamily;
  route: string;
  source: string; // workspace-relative path of the engine/module that implements it
  traceKind: "reference-trace"; // only supported kind today; see honesty rules above
  time: string;
  space: string;
  stable?: boolean;
  inPlace?: boolean;
  summary: string;
};

export const algorithms: AlgorithmDefinition[] = [
  // ---- arrays & aggregation (engine.ts / #lab/<id>) ----
  {
    id: "sum",
    name: "Array sum",
    family: "array",
    route: "#lab/sum",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(1)",
    summary: "Fold a sum over the array while tracking the running total.",
  },
  {
    id: "prefix",
    name: "Prefix sums",
    family: "array",
    route: "#lab/prefix",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(n)",
    summary: "Accumulate running balances; the classic range-query primitive.",
  },
  {
    id: "window",
    name: "Sliding window (fixed size 3)",
    family: "array",
    route: "#lab/window",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(1)",
    summary: "Maintain a running window sum and the best window seen.",
  },
  {
    id: "array",
    name: "Maximum element",
    family: "array",
    route: "#lab/array",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(1)",
    summary: "Single pass keeping the largest value seen.",
  },
  {
    id: "count",
    name: "Count greater than target",
    family: "array",
    route: "#lab/count",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(1)",
    summary: "Threshold counting predicate over the array.",
  },
  {
    id: "add",
    name: "Add target to first value",
    family: "array",
    route: "#lab/add",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(1)",
    space: "O(1)",
    summary: "Smallest traced program: read one value, add the target.",
  },
  // ---- searching (engine.ts / #lab/<id>) ----
  {
    id: "binary",
    name: "Binary search",
    family: "searching",
    route: "#lab/binary",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(log n)",
    space: "O(1)",
    summary: "Halve a sorted interval on every comparison.",
  },
  {
    id: "lower",
    name: "Lower bound",
    family: "searching",
    route: "#lab/lower",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(log n)",
    space: "O(1)",
    summary: "First position where the target could insert.",
  },
  {
    id: "upper",
    name: "Upper bound",
    family: "searching",
    route: "#lab/upper",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(log n)",
    space: "O(1)",
    summary: "First position strictly greater than the target.",
  },
  {
    id: "linear",
    name: "Linear search",
    family: "searching",
    route: "#lab/linear",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(1)",
    summary:
      "Scan left to right; the honest fallback when order does not help.",
  },
  {
    id: "pair",
    name: "Two-sum (sorted, converging)",
    family: "searching",
    route: "#lab/pair",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(1)",
    summary: "Converge opposite ends toward a target sum.",
  },
  // ---- simple sorting (engine.ts / #lab/<id>) ----
  {
    id: "bubble",
    name: "Bubble sort",
    family: "sorting",
    route: "#lab/bubble",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n²)",
    space: "O(1)",
    stable: true,
    inPlace: true,
    summary: "Adjacent swaps settle the suffix each pass.",
  },
  {
    id: "selection",
    name: "Selection sort",
    family: "sorting",
    route: "#lab/selection",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n²)",
    space: "O(1)",
    stable: false,
    inPlace: true,
    summary: "Select the minimum of the suffix and swap it forward.",
  },
  {
    id: "insertion",
    name: "Insertion sort",
    family: "sorting",
    route: "#lab/insertion",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n²)",
    space: "O(1)",
    stable: true,
    inPlace: true,
    summary: "Grow a sorted prefix by shifting each new item left.",
  },
  // ---- comparison & non-comparison sorting (#sorting) ----
  {
    id: "merge",
    name: "Merge sort",
    family: "sorting",
    route: "#sorting",
    source: "src/app/sorting-engine.ts",
    traceKind: "reference-trace",
    time: "O(n log n)",
    space: "O(n)",
    stable: true,
    inPlace: false,
    summary:
      "Divide, sort halves, and merge ordered runs through a temporary buffer.",
  },
  {
    id: "quick",
    name: "Quick sort (Lomuto)",
    family: "sorting",
    route: "#sorting",
    source: "src/app/sorting-engine.ts",
    traceKind: "reference-trace",
    time: "O(n log n) average, O(n²) worst",
    space: "O(n) stack worst-case",
    stable: false,
    inPlace: true,
    summary:
      "Partition around a last-element pivot, then recurse on both sides.",
  },
  {
    id: "heap",
    name: "Heap sort",
    family: "sorting",
    route: "#sorting",
    source: "src/app/sorting-engine.ts",
    traceKind: "reference-trace",
    time: "O(n log n)",
    space: "O(1)",
    stable: false,
    inPlace: true,
    summary: "Build a max heap, then trade the root with the growing suffix.",
  },
  {
    id: "shell",
    name: "Shell sort",
    family: "sorting",
    route: "#sorting",
    source: "src/app/sorting-engine.ts",
    traceKind: "reference-trace",
    time: "O(n²) worst (halving gaps)",
    space: "O(1)",
    stable: false,
    inPlace: true,
    summary:
      "Gap-insertion passes that approach a near-sorted array before gap 1.",
  },
  {
    id: "counting",
    name: "Counting sort",
    family: "sorting",
    route: "#sorting",
    source: "src/app/sorting-engine.ts",
    traceKind: "reference-trace",
    time: "O(n + k)",
    space: "O(k)",
    stable: true,
    inPlace: false,
    summary: "Count occurrences of each value and rewrite the array in order.",
  },
  {
    id: "radix",
    name: "Radix sort",
    family: "sorting",
    route: "#sorting/radix",
    source: "src/app/sorting-engine.ts",
    traceKind: "reference-trace",
    time: "O(d(n+10))",
    space: "O(n+10)",
    stable: true,
    summary: "Distribute signed keys by offset decimal digits.",
  },
  {
    id: "bucket",
    name: "Bucket sort",
    family: "sorting",
    route: "#sorting/bucket",
    source: "src/app/sorting-engine.ts",
    traceKind: "reference-trace",
    time: "O(n²)",
    space: "O(n+10)",
    stable: true,
    summary: "Sort each value interval by insertion and concatenate.",
  },
  // ---- recursion & backtracking ----
  {
    id: "fib",
    name: "Fibonacci call tree",
    family: "recursion",
    route: "#recursion",
    source: "src/app/recursion-engine.ts",
    traceKind: "reference-trace",
    time: "O(φⁿ) naive",
    space: "O(n) stack",
    summary: "The call tree that motivates memoization and DP.",
  },
  {
    id: "fibonacci-dp",
    name: "Fibonacci (tabulated)",
    family: "dynamic-programming",
    route: "#lab/fib",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(n)",
    summary: "Fill F(0..n) bottom-up with no repeated work.",
  },
  {
    id: "fib-invariant",
    name: "Sum loop invariant",
    family: "array",
    route: "#correctness",
    source: "src/app/invariant-engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(n)",
    summary: "Loop invariant: prefix[i] is the sum of the first i entries.",
  },
  {
    id: "queens",
    name: "N-Queens",
    family: "backtracking",
    route: "#queens",
    source: "src/app/queens-engine.ts",
    traceKind: "reference-trace",
    time: "O(n!)",
    space: "O(n)",
    summary: "Place queens row by row; retreat on conflict.",
  },
  // ---- stacks & queues (engine.ts / #lab/<id>) ----
  {
    id: "stack",
    name: "Stack (LIFO)",
    family: "stack-queue",
    route: "#lab/stack",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n) for n pushes/pops",
    space: "O(n)",
    summary: "Push all input, then pop to reverse it.",
  },
  {
    id: "queue",
    name: "Queue (FIFO)",
    family: "stack-queue",
    route: "#lab/queue",
    source: "src/app/engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(n)",
    summary: "Enqueue all, dequeue the front, re-enqueue it.",
  },
  // ---- dynamic programming ----
  {
    id: "lcs",
    name: "Longest common subsequence",
    family: "dynamic-programming",
    route: "#dp",
    source: "src/app/lcs-engine.ts",
    traceKind: "reference-trace",
    time: "O(m·n)",
    space: "O(m·n)",
    summary:
      "Match/mismatch recurrence over prefixes, with path reconstruction.",
  },
  {
    id: "knapsack",
    name: "0/1 Knapsack",
    family: "dynamic-programming",
    route: "#knapsack",
    source: "src/app/knapsack-engine.ts",
    traceKind: "reference-trace",
    time: "O(n·W)",
    space: "O(n·W)",
    summary:
      "Take-or-leave decision per item against a capacity budget, then reconstruct the selection.",
  },
  {
    id: "edit-distance",
    name: "Edit distance (Levenshtein)",
    family: "dynamic-programming",
    route: "#edit-distance",
    source: "src/app/edit-distance-engine.ts",
    traceKind: "reference-trace",
    time: "O(m·n)",
    space: "O(m·n)",
    summary:
      "Min-cost keep/replace/insert/delete alignment over prefixes, with one optimal operation sequence reconstructed.",
  },
  // ---- graphs ----
  {
    id: "bfs",
    name: "Breadth-first search",
    family: "graph",
    route: "#graph",
    source: "src/app/graph-engine.ts",
    traceKind: "reference-trace",
    time: "O(V + E)",
    space: "O(V)",
    summary: "Layer-by-layer expansion with a FIFO frontier.",
  },
  {
    id: "dfs",
    name: "Depth-first search",
    family: "graph",
    route: "#graph",
    source: "src/app/graph-engine.ts",
    traceKind: "reference-trace",
    time: "O(V + E)",
    space: "O(V)",
    summary: "Dive along one branch to the end, then backtrack.",
  },
  {
    id: "dijkstra",
    name: "Dijkstra shortest paths",
    family: "graph",
    route: "#shortest",
    source: "src/app/shortest-path.ts",
    traceKind: "reference-trace",
    time: "O(V² + E) linear scan",
    space: "O(V + E)",
    summary:
      "Settle the closest unsettled vertex; linear-scan variant, not a heap.",
  },
  {
    id: "bellman-ford",
    name: "Bellman–Ford shortest paths",
    family: "graph",
    route: "#shortest",
    source: "src/app/shortest-path.ts",
    traceKind: "reference-trace",
    time: "O(V·E)",
    space: "O(V)",
    summary:
      "Repeated edge relaxation with negative-cycle detection; needs directed edges for negative weights.",
  },
  // ---- trees ----
  {
    id: "segment-sum",
    name: "Segment tree (range sum)",
    family: "tree",
    route: "#segment",
    source: "src/app/segment-engine.ts",
    traceKind: "reference-trace",
    time: "O(log n) query / update",
    space: "O(n)",
    summary:
      "Interval decomposition for O(log n) range sums and point updates.",
  },
  // ---- linked structures ----
  {
    id: "linked-list",
    name: "Singly linked list operations",
    family: "linked-list",
    route: "#linkedlist",
    source: "src/app/list-engine.ts",
    traceKind: "reference-trace",
    time: "O(n)",
    space: "O(n)",
    summary: "Pointer re-wiring for insert, delete, and reverse.",
  },
  // ---- number theory & hashing ----
  {
    id: "sieve",
    name: "Sieve of Eratosthenes",
    family: "number-theory",
    route: "#sieve",
    source: "src/app/sieve-engine.ts",
    traceKind: "reference-trace",
    time: "O(n log log n)",
    space: "O(n)",
    summary: "Strike multiples from p² onward; survivors are prime.",
  },
  {
    id: "hash-linear",
    name: "Hash table (linear probing)",
    family: "hash-table",
    route: "#hash",
    source: "src/app/hash-engine.ts",
    traceKind: "reference-trace",
    time: "O(1) average insert / lookup",
    space: "O(capacity)",
    summary:
      "Key mod capacity with linear probing; collisions visible in the bucket strip.",
  },
  // ---- greedy ----
  {
    id: "activity-selection",
    name: "Activity selection",
    family: "greedy",
    route: "#intervals",
    source: "src/app/interval-engine.ts",
    traceKind: "reference-trace",
    time: "O(n log n)",
    space: "O(n)",
    summary:
      "Sort by end time, take every interval that fits after the last choice; optimal by an exchange argument.",
  },
];

export function validateRegistry(
  list: AlgorithmDefinition[] = algorithms,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const algo of list) {
    if (seen.has(algo.id)) problems.push(`duplicate id ${algo.id}`);
    seen.add(algo.id);
    for (const field of [
      "id",
      "name",
      "route",
      "source",
      "time",
      "space",
      "summary",
    ] as const)
      if (!algo[field]?.trim()) problems.push(`${algo.id}: empty ${field}`);
    if (!algo.route.startsWith("#"))
      problems.push(`${algo.id}: route must start with #`);
    if (algo.traceKind !== "reference-trace")
      problems.push(`${algo.id}: unsupported traceKind ${algo.traceKind}`);
  }
  return problems;
}
