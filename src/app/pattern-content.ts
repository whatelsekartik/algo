export type Pattern = {
  id: string;
  name: string;
  signal: string;
  mechanism: string;
  complexity: string;
  caution: string;
  related?: string;
  lab?: string;
};
function pattern(
  id: string,
  name: string,
  signal: string,
  mechanism: string,
  complexity: string,
  caution: string,
  related?: string,
  lab?: string,
): Pattern {
  return { id, name, signal, mechanism, complexity, caution, related, lab };
}
export const patterns: Pattern[] = [
  pattern(
    "two-pointers",
    "Two pointers",
    "Look for a pair or partition in ordered data.",
    "Move endpoints according to a comparison; sorted order can justify discarding an entire family of candidates.",
    "O(n) after sorting when each pointer moves only inward; sorting may add O(n log n).",
    "The elimination argument generally fails on unsorted input. Distinct-position problems must stop before pointers meet.",
    "pair",
    "lab/pair",
  ),
  pattern(
    "sliding-window",
    "Sliding window",
    "Ask about a contiguous range whose endpoints move forward.",
    "Maintain a summary as entries enter and leave rather than recomputing each overlapping range.",
    "O(n) if each endpoint advances at most n times and updates are O(1).",
    "A variable sum window that shrinks greedily may fail with negative values; fixed-length sums do not have that restriction.",
    "window",
    "lab/window",
  ),
  pattern(
    "fast-slow",
    "Fast and slow pointers",
    "Detect a cycle or find a middle point in a linked sequence.",
    "Advance one reference one link and another two links; relative motion can expose a cycle without a visited set.",
    "O(n) time and O(1) auxiliary space for cycle detection under the usual linked-list model.",
    "Check for null before following two links; this approach is not a generic cycle detector for arbitrary branching graphs.",
    undefined,
    "linkedlist",
  ),
  pattern(
    "prefix",
    "Prefix sums",
    "Many static range-sum queries refer to the same sequence.",
    "Store sums at boundaries; subtract P[l] from P[r+1] for an inclusive query [l,r].",
    "O(n) preprocessing and space, then O(1) per sum query.",
    "Frequent point updates invalidate later prefix values; choose a dynamic structure when updates matter.",
    "prefix",
    "lab/prefix",
  ),
  pattern(
    "difference",
    "Difference arrays",
    "Many range additions are applied before the final sequence is needed.",
    "Record +delta at the start boundary and −delta just after the end; a final prefix scan reconstructs all increments.",
    "O(n + q) time and O(n) space for n positions and q offline updates.",
    "This basic offline form does not immediately answer interleaved updates and queries; guard the end boundary.",
  ),
  pattern(
    "binary",
    "Binary search",
    "A sorted sequence or a monotone predicate has one transition boundary.",
    "Maintain an interval containing the desired boundary; each comparison discards a provably impossible part.",
    "O(log n) predicate checks and O(1) auxiliary space for an iterative interval search.",
    "Without monotonicity the discarded region may contain the answer; distinguish inclusive and half-open bounds.",
    "binary",
    "lab/binary",
  ),
  pattern(
    "answer-search",
    "Binary search on answer",
    "A numeric candidate can be checked for feasibility, and feasibility changes monotonically.",
    "Binary-search the smallest feasible or largest feasible value using a separate feasibility test.",
    "O(C log R), where C is the cost of a feasibility check and R the answer-range size.",
    "Prove monotonicity and choose bounds containing the answer. A non-monotone feasibility test invalidates this approach.",
    "lower",
    "lab/lower",
  ),
  pattern(
    "intervals",
    "Merge intervals",
    "Overlapping time ranges or segments must be consolidated.",
    "Sort by start, keep an active interval, and merge when the next interval overlaps it.",
    "O(n log n) time for comparison sorting; a scan is O(n) afterward.",
    "Decide whether touching endpoints count as overlap and preserve original data if in-place sorting is inappropriate.",
  ),
  pattern(
    "mono-stack",
    "Monotonic stack",
    "Need the next greater/smaller element or a nearest qualifying boundary.",
    "Keep indices whose values are monotone; pop entries once the incoming value resolves them.",
    "O(n) amortized time and O(n) auxiliary space because each index is pushed and popped at most once.",
    "Choose strict versus non-strict comparisons carefully for equal values.",
    "stack",
    "lab/stack",
  ),
  pattern(
    "mono-queue",
    "Monotonic queue",
    "Need a maximum or minimum for every fixed-size sliding window.",
    "Keep candidate indices in a deque ordered by value; discard expired indices at the front and dominated ones at the back.",
    "O(n) amortized time and O(k) auxiliary space for window size k.",
    "Store indices so expiration is detectable; define a consistent policy for equal values.",
    "queue",
    "lab/queue",
  ),
  pattern(
    "hashing",
    "Hash lookup",
    "Repeated membership or key-to-value lookups dominate the task.",
    "Use a hash-based set or map to organize previously seen keys or associated values.",
    "Expected O(1) lookup and insertion under appropriate assumptions; O(n) storage for n distinct keys.",
    "Worst-case behavior and key equality depend on the implementation; a set cannot preserve duplicate counts by itself.",
  ),
  pattern(
    "frequency",
    "Frequency counting",
    "Need counts of repeated values or characters.",
    "Increment a map entry for each item, then inspect the counts or update them as a window changes.",
    "O(n) expected time and O(k) storage with a hash map for k distinct keys.",
    "Define whether keys are case-sensitive and how text is represented; remove or ignore zero counts consistently.",
    "count",
  ),
  pattern(
    "top-k",
    "Top K elements",
    "Only the k largest or smallest items matter, not a fully sorted result.",
    "Keep a heap of at most k candidates and evict the least useful candidate as new items arrive.",
    "O(n log k) time and O(k) extra space for a bounded heap, with k ≥ 1.",
    "Define tie handling and behavior when k exceeds n; sorting may be simpler for small inputs.",
  ),
  pattern(
    "heap",
    "Heap-based frontier",
    "Repeatedly extract the currently highest- or lowest-priority item.",
    "Use a priority queue and update the frontier as new candidates become available.",
    "Typically O(log n) per insert or extraction and O(1) to inspect the top.",
    "A heap is not a fully sorted sequence. Some algorithms need stale-entry handling when priorities change.",
  ),
  pattern(
    "bfs",
    "Breadth-first search",
    "Explore reachability or shortest paths measured in unweighted edges.",
    "A FIFO queue processes vertices in discovery layers; record parents when first discovered.",
    "O(V + E) time and O(V) auxiliary traversal space with adjacency lists.",
    "Ordinary BFS does not minimize weighted path cost. Mark discovered vertices when enqueuing to avoid duplicates.",
    "queue",
    "graph",
  ),
  pattern(
    "dfs",
    "Depth-first search",
    "Explore connected regions, traversal order, or recursive structure.",
    "Follow one path before returning to unexplored neighbors, using a call stack or explicit stack.",
    "O(V + E) time and O(V) traversal space with adjacency lists.",
    "Track visited vertices in graphs with cycles; deep recursion may exceed the language runtime's stack limit.",
    "stack",
    "graph",
  ),
  pattern(
    "backtracking",
    "Backtracking",
    "Construct a solution through choices subject to constraints.",
    "Choose a candidate, recurse, then undo it when that branch cannot lead to an acceptable result.",
    "Often exponential; the actual bound depends on branching, depth and pruning.",
    "Undo every state change before trying the next branch. Pruning must not discard valid solutions.",
    undefined,
    "queens",
  ),
  pattern(
    "divide",
    "Divide and conquer",
    "A problem can be split into smaller independent pieces and their answers combined.",
    "Recursively solve subproblems, then merge or combine the results.",
    "Depends on the recurrence: for example, merge sort uses O(n log n) time.",
    "Overlapping subproblems may be recomputed repeatedly; consider memoization when the same states recur.",
    "fib",
    "recursion",
  ),
  pattern(
    "greedy",
    "Greedy choice",
    "A locally chosen step may be extendable to an optimal global solution.",
    "Make a locally optimal choice and prove, often by an exchange argument, that an optimal solution can include it.",
    "Depends on the problem; sorting-based greedy scans often take O(n log n).",
    "A plausible local choice is not a proof. Greedy coin selection, for example, can fail for arbitrary denominations.",
  ),
  pattern(
    "dp",
    "Dynamic programming",
    "Repeated subproblems and a well-defined state connect smaller answers to a larger one.",
    "Define states and transitions, then memoize recursion or fill a table in dependency order.",
    "Typically number of states times work per transition; storage depends on retained states.",
    "State definitions, base cases and evaluation order are essential; avoid assuming every recursive problem benefits from a table.",
    "fib",
    "dp",
  ),
  pattern(
    "bitmask",
    "Bitmasking",
    "A small finite set must be represented and subsets inspected.",
    "Use one bit per item; set, clear and test membership with bitwise operations.",
    "A mask uses O(n) bits; enumerating all subsets takes O(2ⁿ) states.",
    "Exponential enumeration becomes infeasible quickly. Integer width and signed bitwise semantics differ by language.",
  ),
  pattern(
    "union-find",
    "Union find",
    "A sequence of merges and connectivity queries groups elements into components.",
    "Represent each component by a root; union roots and use path compression with union by size or rank.",
    "Near-constant amortized time per operation with both optimizations; O(n) storage.",
    "The standard structure does not support arbitrary edge deletion or identify paths inside a component.",
  ),
  pattern(
    "tree-traversal",
    "Tree traversal",
    "Visit every node or compute information from parent-child relationships.",
    "Use preorder, inorder, postorder or level-order traversal according to when the computation needs each node.",
    "O(n) time; auxiliary space depends on height or traversal frontier.",
    "Inorder is sorted only for a binary search tree satisfying its ordering invariant.",
    undefined,
    "tree",
  ),
  pattern(
    "graph-traversal",
    "Graph traversal",
    "Explore reachable vertices or connected components in a network.",
    "Apply BFS or DFS from a start; repeat from unvisited vertices when the whole graph must be covered.",
    "O(V + E) over the whole graph with adjacency lists and a visited set.",
    "Respect edge direction and disconnected components; traversal order can depend on neighbor order.",
    undefined,
    "graph",
  ),
  pattern(
    "sweep",
    "Sweep line",
    "Spatial or interval events can be processed in sorted order.",
    "Sort endpoints or other events, then maintain only the active information needed as the sweep advances.",
    "Often O(n log n) from sorting and a balanced active-set structure, depending on the task.",
    "The order of tied events controls whether touching endpoints are considered overlapping.",
  ),
  pattern(
    "meet-middle",
    "Meet in the middle",
    "A full exponential search is too large but the input can be split into two moderate halves.",
    "Enumerate partial results for each half, then match or combine them using sorting or a lookup structure.",
    "Often O(2^(n/2)) space and roughly that many partial states, plus matching costs.",
    "This still grows exponentially and may consume substantial memory; the way halves combine must be justified.",
  ),
];
export type PatternChallenge = {
  prompt: string;
  choices: string[];
  correct: string;
  explanation: string;
};
export const patternChallenges: PatternChallenge[] = [
  {
    prompt:
      "A stream of a million scores arrives. Only the largest five matter and storage is limited.",
    choices: ["top-k", "intervals", "prefix"],
    correct: "top-k",
    explanation:
      "A min heap of five entries keeps the weakest retained score available for replacement.",
  },
  {
    prompt:
      "Given 40 large weights, decide whether a subset sums to a target too large for a dense table.",
    choices: ["greedy", "meet-middle", "bfs"],
    correct: "meet-middle",
    explanation:
      "Two lists of about one million subset sums replace a search over roughly a trillion subsets.",
  },
  {
    prompt:
      "Count the maximum number of simultaneous active reservations from endpoint events.",
    choices: ["sweep", "binary", "dfs"],
    correct: "sweep",
    explanation:
      "Each start and end changes the active count. Process tied endpoints according to the interval convention.",
  },
  {
    prompt:
      "A stream of new undirected connections arrives. Check whether endpoints already share a component.",
    choices: ["binary", "union-find", "top-k"],
    correct: "union-find",
    explanation:
      "Represent components by roots. Each new connection either merges two roots or leaves connectivity unchanged.",
  },
  {
    prompt: "For every day find the next day with a strictly higher price.",
    choices: ["mono-stack", "dp", "two-pointers"],
    correct: "mono-stack",
    explanation:
      "Keep unresolved days in decreasing price order. Each larger price resolves all strictly smaller entries on top.",
  },
  {
    prompt:
      "A fixed array receives thousands of unrelated range-sum queries and no updates. Which preprocessing makes each query constant time?",
    choices: ["prefix", "sliding-window", "bfs"],
    correct: "prefix",
    explanation:
      "A prefix sum at each boundary lets a query subtract two values. A single sliding window is less convenient for unrelated ranges.",
  },
  {
    prompt:
      "In a sorted array, find whether two distinct entries sum to a target using constant extra space.",
    choices: ["two-pointers", "dfs", "difference"],
    correct: "two-pointers",
    explanation:
      "The end-pair sum tells which endpoint cannot participate in any remaining solution.",
  },
  {
    prompt:
      "Find shortest paths measured in edge count in an unweighted graph.",
    choices: ["bfs", "greedy", "top-k"],
    correct: "bfs",
    explanation:
      "BFS explores by distance layers, so the first discovery uses the fewest edges.",
  },
  {
    prompt:
      "Place queens one row at a time; if a choice blocks every continuation, undo it and try another.",
    choices: ["backtracking", "prefix", "mono-queue"],
    correct: "backtracking",
    explanation:
      "The search explores choices and reverses them when a branch fails.",
  },
  {
    prompt:
      "After many range additions, produce the final values once. Updates and output are not interleaved.",
    choices: ["difference", "binary", "top-k"],
    correct: "difference",
    explanation:
      "Record changes at boundaries and reconstruct final values with one prefix scan.",
  },
];
