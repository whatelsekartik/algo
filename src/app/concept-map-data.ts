export type ConceptLink = { label: string; href: string; relationship: string };
export type ConceptGroup = { id: string; title: string; description: string; links: ConceptLink[] };
/** Connections describe suggested learning relationships, not mandatory prerequisites. */
export const conceptGroups: ConceptGroup[] = [
  { id: "foundations", title: "Programming foundations", description: "Expressions and control flow support the algorithms in the rest of the workspace.", links: [
    {label:"Language essentials",href:"#languages",relationship:"Learn syntax across four languages"},
    {label:"Loops and functions",href:"#lesson/sum",relationship:"Apply iteration to accumulation"},
    {label:"Loop invariants",href:"#correctness",relationship:"Explain why accumulation is correct"},
    {label:"Complexity growth",href:"#complexity",relationship:"Compare how modeled work grows"},
  ]},
  { id: "arrays", title: "Arrays, ranges and search", description: "Array indexing leads to search, range summaries and pointer strategies.", links: [
    {label:"Arrays",href:"#lesson/array",relationship:"Start with indexed storage"},
    {label:"Binary search",href:"#lesson/binary",relationship:"Eliminate intervals in sorted data"},
    {label:"Two pointers",href:"#patterns/two-pointers",relationship:"Move endpoints using order"},
    {label:"Sliding window",href:"#lesson/window",relationship:"Reuse work across neighboring ranges"},
    {label:"Prefix sums",href:"#lesson/prefix",relationship:"Preprocess static range sums"},
    {label:"Segment tree",href:"#segment",relationship:"Support range sums with point updates"},
  ]},
  { id: "sorting", title: "Sorting and ordering", description: "Sorting helps organize data for searching and scanning.", links: [
    {label:"Bubble sort",href:"#lab/bubble",relationship:"Trace comparisons and swaps"},
    {label:"Insertion sort",href:"#lesson/insertion",relationship:"Grow a sorted prefix"},
    {label:"Merge, quick and heap sort",href:"#sorting",relationship:"Compare divide-and-conquer and heap approaches"},
    {label:"Binary search",href:"#lab/binary",relationship:"Use sorted order to discard candidates"},
  ]},
  { id: "structures", title: "Linked structures and graphs", description: "Stacks and queues help organize traversal through trees and graphs.", links: [
    {label:"Stack",href:"#lesson/stack",relationship:"Inspect last-in, first-out operations"},
    {label:"Queue",href:"#lesson/queue",relationship:"Inspect first-in, first-out operations"},
    {label:"Linked list",href:"#linkedlist",relationship:"Trace links and node updates"},
    {label:"Binary search tree",href:"#tree",relationship:"Explore ordered tree operations"},
    {label:"BFS and DFS",href:"#graph",relationship:"Use queues or stacks to explore graph edges"},
    {label:"Dijkstra",href:"#shortest",relationship:"Explore shortest paths with nonnegative weights"},
  ]},
  { id: "recursion", title: "Recursion, backtracking and DP", description: "Breaking problems into states can reveal repeated work or a search tree.", links: [
    {label:"Recursion call tree",href:"#recursion",relationship:"Follow calls and returns"},
    {label:"Fibonacci tabulation",href:"#lesson/fib",relationship:"Reuse previously computed states"},
    {label:"Longest common subsequence",href:"#dp",relationship:"Build a two-dimensional DP table"},
    {label:"N-Queens",href:"#queens",relationship:"Choose, recurse and undo"},
    {label:"Dynamic programming pattern",href:"#patterns/dp",relationship:"Consider state definitions and transitions"},
  ]},
  { id: "practice", title: "Apply and review", description: "Use reference material, practice problems and self-assessed review together.", links: [
    {label:"Pattern library",href:"#patterns",relationship:"Recognize strategies and their limitations"},
    {label:"Practice",href:"#practice",relationship:"Try existing coding exercises"},
    {label:"Contest starter guide",href:"#contest",relationship:"Work through introductory contest examples"},
    {label:"My Learning",href:"#me",relationship:"Review bookmarks and optional revision schedule"},
  ]},
];
