import { courses } from "./courses/catalog.ts";

export const destinations = [
  {
    id: "courses",
    name: "Courses",
    keywords: "beginner intermediate advanced learning path curriculum",
  },
  ...courses.map((c) => ({
    id: "courses/" + c.id,
    name: c.title + " · " + c.subject,
    keywords: [
      c.level,
      c.outcome,
      "course",
      ...c.steps.map((s) => s.title),
    ].join(" "),
  })),
  {
    id: "practice/patterns",
    name: "Pattern lab",
    keywords: "interview problems trace practice predictions",
  },
  {
    id: "practice/challenges",
    name: "Coding challenges",
    keywords: "solve practice JavaScript tests",
  },
  {
    id: "algorithms",
    name: "Algorithm index",
    keywords: "algorithm registry index reference trace complexity map all",
  },
  {
    id: "graph",
    name: "BFS and DFS graph lab",
    keywords: "graph breadth first depth first traversal queue stack",
  },
  {
    id: "dp",
    name: "Longest common subsequence lab",
    keywords: "dynamic programming lcs subsequence table recurrence",
  },
  {
    id: "tree",
    name: "Binary search tree lab",
    keywords: "bst trees insertion deletion traversal search",
  },
  {
    id: "segment",
    name: "Segment tree range sums",
    keywords: "segment tree range sum point update query",
  },
  {
    id: "sorting",
    name: "Merge, quick, heap, shell and counting sort lab",
    keywords:
      "sort sorting merge quick heap shell counting partition pivot heapify gap counts",
  },
  {
    id: "queens",
    name: "N-Queens backtracking lab",
    keywords: "queen queens backtracking recursion chess board",
  },
  {
    id: "linkedlist",
    name: "Singly linked list lab",
    keywords: "linked list pointers nodes reverse insert delete",
  },
  {
    id: "shortest",
    name: "Dijkstra and Bellman–Ford shortest paths",
    keywords:
      "graph weighted distance shortest path relaxation dijkstra bellman ford negative cycle",
  },
  {
    id: "knapsack",
    name: "0/1 Knapsack dynamic programming lab",
    keywords:
      "knapsack 0/1 dp table subproblem weight capacity value recurrence",
  },
  {
    id: "edit-distance",
    name: "Edit distance (Levenshtein) DP lab",
    keywords:
      "edit distance levenshtein dp table substitution insertion deletion dynamic programming",
  },
  {
    id: "intervals",
    name: "Greedy activity selection (intervals)",
    keywords:
      "greedy activity selection interval scheduling earliest end time overlap",
  },
  {
    id: "sieve",
    name: "Sieve of Eratosthenes lab",
    keywords:
      "sieve eratosthenes prime numbers number theory marking multiples",
  },
  {
    id: "arena",
    name: "Pattern Arena — brute vs optimal, predict & break-and-fix",
    keywords:
      "pattern arena brute force vs optimal race predict next step break and fix debugging trapping rain water merge intervals course schedule leetcode interview two pointers topological sort kahn",
  },
  {
    id: "crt",
    name: "Chinese Remainder Theorem lab",
    keywords:
      "chinese remainder theorem crt congruences congruential system modulo coprime garner merge bezout extended euclid cp-algorithms",
  },
  {
    id: "trace-your-code",
    name: "Trace your own code — Python & JavaScript visualizer",
    keywords:
      "trace my own code paste code visualizer settrace breakpoint step through python javascript debug own solution owntrace",
  },
  {
    id: "credits",
    name: "Credits / Open Source — Pyodide, Judge0, Algorithm Visualizer, OpenDSA",
    keywords:
      "credits open source attribution licenses mpl mit gpl pyodide judge0 algorithm visualizer opendsa dipjul third party notices",
  },
  {
    id: "hash",
    name: "Hash table with linear probing lab",
    keywords: "hash table hashing collision bucket probing linear load factor",
  },
  {
    id: "recursion",
    name: "Recursive Fibonacci call tree",
    keywords: "recursion call stack fibonacci base case",
  },
  {
    id: "concept-map",
    name: "Concept map",
    keywords: "topics connections learning paths discovery",
  },
  {
    id: "patterns",
    name: "Problem-solving pattern library",
    keywords:
      "two pointers window graph greedy dynamic programming prefix binary backtracking pattern recognition",
  },
  {
    id: "correctness",
    name: "Algorithm correctness and loop invariants",
    keywords:
      "correctness proof invariant initialization maintenance termination sum",
  },
  {
    id: "complexity",
    name: "Complexity and operation growth",
    keywords: "big o big theta time space quadratic logarithmic analysis",
  },
  {
    id: "contest",
    name: "Competitive programming starter guide",
    keywords:
      "contest bronze silver prefix sums simulation two pointers intern prep series quant devclub iitd problem of the day 40-day",
  },
  {
    id: "cheatsheets",
    name: "Cheat Sheets (devhints)",
    keywords:
      "cheat sheet cheatsheets devhints rstacruz shortcuts bash git docker python regex reference quick tools keyboard",
  },
  {
    id: "interview-questions",
    name: "Interview questions by company (vendored)",
    keywords:
      "interview questions companies amazon google microsoft geeksforgeeks bank links sde",
  },
  {
    id: "library",
    name: "Reference Library (vendored collections)",
    keywords:
      "reference library vendored thealgorithms python typescript javascript trekhleb cp-algorithms neetcode doocs leetcode solutions mit gpl cc-by-sa",
  },
  {
    id: "cp-algorithms",
    name: "cp-algorithms articles (vendored)",
    keywords:
      "cp-algorithms competitive programming articles binary exponentiation fft ntt segment tree suffix array graph theory number theory emaxx",
  },
  {
    id: "trekhleb",
    name: "trekhleb JavaScript Algorithms (vendored)",
    keywords:
      "trekhleb javascript algorithms interview readme complexity avl trie heap graph dijkstra with tests",
  },
  {
    id: "neetcode",
    name: "NeetCode solutions (vendored)",
    keywords:
      "neetcode leetcode solutions python javascript java cpp blind 75 neetcode 150 patterns two sum anagram",
  },
  {
    id: "doocs",
    name: "doocs LeetCode solutions slice (vendored)",
    keywords:
      "doocs leetcode solutions code python java cpp javascript problems 1-199 cc-by-sa",
  },
  {
    id: "language-focus",
    name: "Language-specific features",
    keywords:
      "python generator list java interface arraylist c++ template vector javascript closure promise",
  },
  {
    id: "languages",
    name: "Language essentials",
    keywords:
      "python javascript c++ java beginner variables loops conditions arrays",
  },
];
