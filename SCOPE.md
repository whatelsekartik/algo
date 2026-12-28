# Algoground scope

This branch is a runnable expansion of the existing product. It is still a work in progress. Start with `npm ci && npm run dev` on Node 24. Open `/#algorithms`, choose an experiment and step through it. For optional services, migrations and verification see [Operations](OPERATIONS.md).

## Gap matrix

The base is d504849. Inspection found a later revision than the original 15-unit brief. It already included 17 core units, several specialist visualizers, a QuickJS worker, a guarded remote execution route, four-language templates, patterns, revision and three pinned resource collections. The implementation keeps these features.

| Area | Baseline | This branch | Remaining |
| --- | --- | --- | --- |
| Execution model | Guided reference engines and separate JavaScript snapshots | Shared event contract, checkpoints, variable inspection, source hooks and a replay for edited code | Migrate remaining independent guided controllers and offer adapters for other languages |
| Visualization | Separate labs and fixed graph examples | 81 editable experiments and a graph editor, with operation controls, table dependencies, calls, memory and boards | Richer layout controls for dense inputs, draggable nodes, broader tree operations and random generators |
| Sorting | Eight sorts across two engines | Ten sorts and a shared-input metrics comparison | Editable versions for all seven specialist reference sorts, fully comparable event granularity |
| Content | 17 linked units, 18 shared topics, 16 focused language lessons | Preserved core, 39 focused lessons, interactive examples and 81 new experiment briefs | Full-length treatment and four-language code for all advanced topics, projects and comprehensive assessments |
| Practice | Basic checks and editable solutions | 17 multi-case problems, 81 experiment challenges, 187 pattern exercises, hints, separate drafts, test feedback and recognition drills | More independent tests per challenge, custom equivalence rules, hidden grading and verified company tagging |
| Discovery | Existing search, patterns and concept routes | Ranked filterable finder, source examples, prerequisites, 26 pattern applications and a five-tier contest ladder | A complete contest syllabus, timed judge and automatic prerequisite mastery tracking |
| Imported material | Pinned Markdown and code | Original animated guide variants, switchable traces, headings, reading sizes, copy controls and source links | Permissions review, per-article editorial exercises and automated link checking |
| Persistence | Anonymous database activity and local fallback | GitHub identity, sessions, indexed account entries, history, guest separation, saved lab inputs and notes | Live provider validation, offline conflict handling, retention jobs and deeper learning analytics |
| Verification | Existing algorithm and content checks | Replay fixtures, VM boundary checks, differential tests, native harness tests, Chromium and disposable PostgreSQL checks | Managed service staging, broader browser/device and accessibility coverage, load testing and security review |

## What to explore

| Route | What learners can do |
| --- | --- |
| #learn, #lesson/binary, #lab/binary | Follow guided instruction, compare languages, change an input, run an edited function, and see the actual JavaScript hooks in the main panel |
| #algorithms | Filter the 39 guided entries and 81 editable experiments. Subjects overlap across catalogs. |
| #studio/dijkstra | Change vertices, edges, directedness, weights, start, goal and layout. Step through frontier and distance updates. |
| #studio/avl, #studio/heap, #studio/dsu | Explore rotations, priority changes and path compression with state snapshots. |
| #studio/memo, #studio/align, #studio/pack | Follow a cache hit, inspect recorded dependencies and reconstruct a solution. |
| #sorting | Compare all ten reference runs using counts of key comparisons, main-array swaps, writes and events. Negative keys disable this implementation of counting sort. |
| #practice/patterns, #studio/p-pair, #challenge/p-pair | Explore 30 groups in five shared views, edit the code or start from scratch. Predict a step, rewind or export a JSON replay. |
| #practice, #solve/sum, #challenge/coins | Solve with feedback, test against multiple published cases, inspect a failure and retry. |
| #languages, #language-focus | Switch implementations, predict outputs, edit runnable examples and answer checks. |
| #patterns, #contest, #concept-map | Identify approaches, move from Bronze through advanced exploration and inspect prerequisite links. |
| #prep, #cheatsheets, #interview-questions | Read historical sources with attribution and work through a short interactive warm-up. |
| #library, #ta-python, #ta-typescript, #ta-website, #trekhleb, #cp-algorithms, #neetcode, #doocs | Browse five pinned MIT vendored libraries in-app (TheAlgorithms Python/TypeScript/website, trekhleb, NeetCode solutions) plus attribution cards linking cp-algorithms and doocs upstream (CC-BY-SA-4.0, not vendored); GPL-3.0 and unlicensed trees were removed before launch; LeetCode statements are excluded throughout |
| #me | Reopen notes, bookmarks, examples and drafts, inspect check results and review due core lessons. |

## Coverage

- Arrays, summation, counting, maxima, linear and binary search, lower and upper bounds, two pointers, windows, prefix sums, stacks and queues remain in the core. New searches include jump, interpolation, exponential, ternary and binary search on an answer.
- Sorting covers bubble, selection, insertion, merge, quick, heap, counting, Shell, radix and bucket. Guided visualizations also include a sieve, linked lists, hashing, segment sums, greedy interval selection, a BST, Fibonacci calls, N-Queens and dynamic programming.
- Editable structures include vector growth, circular buffers, deques, doubly and circular linked lists, probing and chaining, union–find, AVL, heap, trie, Fenwick, sparse tables, LCA, heavy-light paths, tree DP, lazy and persistent trees, red-black insertion, treap construction and a suffix tree. The lifetime model is conceptual.
- Editable graphs include BFS, DFS, Dijkstra, Bellman–Ford, Floyd–Warshall, Kruskal, Prim, Kahn, components, Tarjan, Kosaraju, bridges and articulation points, and DAG path counts. Cycle handling is demonstrated within applicable algorithms.
- DP includes Fibonacci memoization, minimum coins, LIS, subset sum, grid paths, matrix chains, bitmask and digit states, both knapsack variants, rod cutting, LCS and edit distance. Click a computed table cell to inspect recorded predecessors. Reconstruction depends on the particular recurrence.
- Recursion and board problems cover factorial, Hanoi, permutations, combinations, subsets, Sudoku, maze and word search. Strings include naive matching, KMP, Rabin–Karp, Z, Manacher, suffix arrays and substring hashing.
- Number and geometry experiments cover GCD, fast powers, factors, combinations, modular inverses, bits, turns, intersection, convex hull and closest pair with a sweep. Greedy experiments include fractional knapsack, job scheduling and Huffman coding.

## Limits that affect learners

The 18 common lessons provide 72 programs. Additional focused examples cover 12 C++, 10 Python, 9 Java and 8 JavaScript topics. Some advanced language features are grouped. These tracks are not exhaustive language references. The asynchronous JavaScript example is a reading exercise in the synchronous workbench. Ordinary example edits in this workbench are temporary. The lab and challenge editors have persistent drafts.

JavaScript runs locally. Python runs locally in the browser via Pyodide (CDN-loaded worker, MPL-2.0). C++ and Java use an optional operator-provided Judge0 deployment; without it, editing and export remain available and Run reports the missing service. Remote output has no source-level replay. Arbitrary JavaScript only produces a trace where valid hooks run. Reference runs remain labeled. The model records chosen events, so omitted operations cannot be reconstructed.

Limits favor legibility. Graphs allow 1–10 vertices and 30 distinct edges, without loops. Dense diagrams may need scrolling or a different layout. Some tree experiments rebuild from the insertion sequence before applying a single query. Many programs use small integer and ASCII inputs. Input validation does not prove arbitrary modified code correct. See [Architecture](ARCHITECTURE.md) for trace caps and replay semantics.

Practice results are for private self-study. Core evaluation uses 10 or 12 inputs. The 81 studio challenges use 190 published examples and the 187 Pattern lab entries use 582 examples, with exact serialized output comparisons and specified reference ordering. Passing does not establish general correctness. Progress history is per account. The revision scheduler covers core lessons, with separate retry lists for experiments.

Use the quick access bar to open the concept map, graph editor, internship series, cheat sheets or company archive. The menu opens a larger directory with featured experiments and references. Cheat sheets open on Git by default. Select a sheet, press `/` to search its topics and commands, then copy snippets or print the filtered view. Stars stay in this browser. The original deep links and pinned source links still work.

The three existing snapshots include 217 cheat sheets, 40 prep days, 24 interview reports and 365 company entries, 364 with local files. The Reference Library adds eight pinned snapshots (5,888 files): TheAlgorithms Python (1,680 files, MIT), TypeScript (211, MIT), JavaScript (732, GPL-3.0, isolated read-only tree) and website source (160, MIT), trekhleb's JavaScript Algorithms (518 files, 111 topics, MIT), cp-algorithms (241 files, 170 articles, CC-BY-SA-4.0 verbatim), NeetCode solutions (1,653 files, 410 problems in Python/JavaScript/Java/C++, MIT — statements excluded) and a doocs code-only slice (693 files, problems 1–199 plus basic/ theory, CC-BY-SA-4.0 — per-problem READMEs excluded because they reproduce LeetCode statements). Indexes regenerate via `scripts/gen-collections.mjs`. They are historical materials. Reports do not establish current interview policy or question frequency. The reader's animated exercises are original teaching aids, independent of upstream code. See [Third-party notices](THIRD-PARTY-NOTICES.md) before redistribution.

## Pattern lab boundaries

The catalog covers the 28 topic groups in the linked interview index, plus prefix sums and queues. It uses locally written variants with bounded inputs, including substitutes for unnamed challenges. It is not an exact mirror. Repeated topics can share exercises across the wider course. Two of its 187 entries reuse the existing Sudoku and word search solvers. See the specification inside each exercise for tie-breaking, graph direction, and output order. The concurrency exercises illustrate scheduling, not parallel execution.

The code in the editor is executable JavaScript, generated from TypeScript packs. Python practice templates have the same cases and a separate Pyodide console link. Pattern lab grading and synchronized traces are JavaScript only. No hosted Python runtime, external visualizer source, multiplayer, 3D city or AI generation service was added. The agent-authored modules are checked into source control. Attribution for the external pieces (Pyodide MPL-2.0 hosted console, Judge0 GPL-3.0 separate service, Algorithm Visualizer/OpenDSA MIT comparison links, dipjul MIT index) is recorded in THIRD-PARTY-NOTICES.md and shown on the `#credits` page, reached from the menu and the Practice footer. Learners can also trace their own Python (Pyodide `settrace`) or JavaScript (acorn-instrumented, QuickJS sandbox) code into the same frame schema at `#trace-your-code`; frames are capped and validated like pack traces.
