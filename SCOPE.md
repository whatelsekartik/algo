# Algoground · first vertical slice

Explore, Curriculum, Visual Lab, Practice and My Learning use hash links. A fresh browser starts without simulated progress. This is a learning tool, not an online judge or credential system. One HTTP-only cookie identifies a browser workspace; losing it loses access. There is no account sync, recovery or production abuse protection. Use PostgreSQL and apply `npx drizzle-kit push` for the activity schema. Set `DATABASE_URL` to the PostgreSQL connection string in the deployment's runtime environment (for example, in Vercel's project environment variables). The build does not require it. Without a reachable database, the app falls back to browser-local progress for preview; that data is not synced between browsers or automatically copied to the database. The database health check still requires a database. Each learner/item has its own row. Passing a concept check and passing practice tests are separate; opening a lesson only adds history.

## Available

The language essentials workspace (`#languages`) has eighteen introductory topics (including variables, conditions, loops, functions, strings, copying, frequency maps, recursion, stacks, binary search and nested-loop complexity), each with comparable examples in JavaScript, Python, C++ and Java, explanations and checks. A language-specific companion (`#language-focus`) adds four focused lessons per language. These are not complete language courses; the reference examples on these pages are not executable in place.

17 linked units: variables, loops, conditions and complexity; arrays, stacks, queues; linear search, binary search, lower bound, upper bound, bubble sort, selection sort, insertion sort, Fibonacci tabulation; two pointers, sliding window and prefix sums. Each has a quiz, local reference trace, examples in four languages and one practice function. Four introductory paths reuse these units. The pattern library (`#patterns`) surveys 26 strategies with signals, mechanisms, complexity caveats and five recognition exercises; dedicated lessons and visualizations are linked only where implemented. The original pattern drill has four additional scenarios. The contest and interview paths are starter sequences, not complete courses. An additional contest starter guide (`#contest`) includes four original Bronze/Silver-style worked examples, checks and links to related practice. Historical company collections link out; no frequency claims are made.

`course.ts` owns content and starter datasets. `engine.ts` generates immutable-by-convention snapshots and the highlighted pseudocode step. `lab.tsx` plays and inspects them. `programs.ts` contains version 1 of standalone language templates. `editor.tsx` offers editing, JS formatting, copying and export. `runner.ts` starts a browser worker per invocation and `isolate.ts` runs a separate QuickJS WebAssembly context with no network, DOM or filesystem bindings. Limits: 350 ms VM interrupt deadline, 4 s worker lifetime, 12 MiB VM memory, 256 KiB stack, 3,000 log characters, 250 recorded events, 80,000 serialized output characters. This does not bound total browser memory. Local tests check output, not asymptotic complexity, code style or algorithm choice. The fixed practice examples are not secret. The main chart always runs the reference, while JavaScript emit calls populate a separate scrubber. Bubble and selection sorts can also be compared on the same input with independently generated reference traces and step counters. Stack and queue traces use dedicated LIFO/FIFO containers. Sorting charts scale heights relative to the minimum when negative numbers are supplied. Array, stack and queue controls edit the starting input; play traces the relevant exercise. Python, C++ and Java can be sent to an optional separately configured Judge0-compatible isolated service for execution; they are editable/exportable without it. Remote runs do not provide multi-case evaluation or user-code visualization. Java requires 10+ for local variable inference.

The Visual Lab also includes a separate BFS and DFS graph exploration at `#graph`. It uses a typed, serializable event stream and a pure state reducer (`graph-engine.ts`). Learners can edit vertices and directed or undirected edges as text, choose a start, inspect the graph, queue or call stack, traversal order, parent links and paths, and step, play, scrub or revisit execution history. It is a reference trace, not a trace of user-edited code. It supports up to 12 vertices and 30 edges; graph positions are arranged automatically rather than dragged. Graph inputs are not persisted. BFS and recursive DFS are implemented in this graph lab, not the broader requested graph algorithm collection.

The LCS dynamic-programming lab at `#dp` fills a typed table trace, highlights dependencies for selected cells, shows one reconstructed subsequence and provides input editing and playback. It accepts ASCII letters/digits up to 10 characters per input and remains a reference visualization; other DP problems are not implemented.

The binary search tree lab (`#tree`) builds unique-key trees from an input sequence and animates search, insert, and deletion, including successor replacement. It shows in-order traversal and supports step-by-step playback. The tree is not self-balancing; tree inputs are not persisted.

A recursive Fibonacci lab at `#recursion` traces real calls and returns, displays the call tree and stack, and contrasts repeated recursion with tabulation. It is a reference trace, limited to n ≤ 7.

A weighted graph lab (`#shortest`) traces Dijkstra with a linear minimum scan, edge relaxation, distances, parents, custom nonnegative weights, directed/undirected edges, and tentative/final paths. It is not a heap implementation or a trace of edited code.

A singly linked-list lab (`#linkedlist`) illustrates node identities, next links, insertion, deletion and in-place reversal, including temporarily detached nodes. Its node IDs are conceptual, not memory addresses.

The N-Queens lab (`#queens`) generates a genuine first-solution backtracking trace with candidate conflicts, placements, removals and an inspectable board. Sizes 1–6 are supported; it does not enumerate all solutions.

The complexity exploration (`#complexity`) compares modeled operation counts, includes logarithmically scaled bars, a concept check, and links to reference traces. Counts describe specific models and are not timings.

The correctness lesson (`#correctness`) teaches initialization, maintenance and termination with an interactive sum-loop invariant and custom input.

The advanced sorting lab (`#sorting`) traces merge sort, last-pivot quicksort, and heap sort with comparisons, main-array writes, swaps, history and playback. Merge comparisons refer to a visible temporary buffer; the heap is shown as an array, not a tree. These are reference traces, not edited-code execution.

My Learning now includes optional self-assessed revision reminders for the 17 existing lessons. New items are due immediately; recall and retry schedule fixed intervals. Reminders use workspace storage and are not automatic assessments or cross-device accounts.

The segment tree lab (`#segment`) traces inclusive range-sum queries and point updates with explicit snapshot playback; updates can be committed to the next operation. It is a reference trace, not user-code instrumentation.

The curated concept map (`#concept-map`) groups existing resources into six suggested study routes. It is an accessible topic-and-link map, not a prerequisite graph or assessment of mastery.

## Not implemented

Full language courses, a provisioned and audited public execution service and multi-case evaluation for Java, Python and C++, source-level stepping, semantic search, collaborative or cross-device accounts, advanced revision analytics, interactive prerequisite graphs, drag-and-drop graph editing and advanced tree visualizations, general recursion and backtracking exercises, most advanced algorithms, company datasets and full contest tiers remain future work. Add new lessons with stable IDs, a generator and matching pseudocode, reference templates and tests. For non-array tasks add a typed state payload and specialized renderer instead of coercing graph or tree state into bars. Any new runtime must enforce isolation before enabling execution. Do not execute arbitrary submissions in the application process.

## Validation and references

Run `node --experimental-strip-types --test tests/*.mjs` on Node 22.13+ for result, ordering, empty input, duplicates, negatives, index and reference checks. Typecheck with `npx next typegen` and `npm exec tsc -- --noEmit`, then `npm run build`.

All lesson prose, examples, diagrams and trace engines are original. Public GitHub repository landing pages and high-level trees were surveyed for taxonomy and layout, not vendored. This is not a full code, license or implementation audit. No repository code or problem collection was imported. Recheck licenses at a pinned revision before any reuse. Main orientation sources:

- [Pattern grouping](https://github.com/Chanda-Abdul/Several-Coding-Patterns-for-Solving-Data-Structures-and-Algorithms-Problems-during-Interviews), [Hello Algo](https://github.com/krahets/hello-algo), [Algorithm Visualizer](https://github.com/algorithm-visualizer/algorithm-visualizer).
- Language coverage: TheAlgorithms [Java](https://github.com/TheAlgorithms/Java), [Python](https://github.com/TheAlgorithms/Python), [C++](https://github.com/TheAlgorithms/C-Plus-Plus), [JavaScript Algorithms](https://github.com/trekhleb/javascript-algorithms).
- Contest and interview orientation: [CP-Algorithms](https://github.com/cp-algorithms/cp-algorithms), [USACO Guide](https://github.com/cpinitiative/usaco-guide), [Tech Interview Handbook](https://github.com/yangshun/tech-interview-handbook), [historical company links](https://github.com/liquidslr/leetcode-company-wise-problems).
