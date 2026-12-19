# Algoground · first vertical slice

Explore, Curriculum, Visual Lab, Practice and My Learning use hash links. A fresh browser starts without simulated progress. This is a learning tool, not an online judge or credential system. One HTTP-only cookie identifies a browser workspace; losing it loses access. There is no account sync, recovery or production abuse protection. Use PostgreSQL and apply `npx drizzle-kit push` for the activity schema. Each learner/item has its own row. Passing a concept check and passing practice tests are separate; opening a lesson only adds history.

## Available

15 linked units: variables, loops, conditions and complexity; arrays, stacks, queues; linear search, binary search, lower bound, bubble sort, selection sort, Fibonacci tabulation; two pointers, sliding window and prefix sums. Each has a quiz, local reference trace, examples in four languages and one practice function. Four introductory paths reuse these units. Pattern recognition has four scenarios. The contest and interview paths are starter sequences, not complete courses. Historical company collections link out; no frequency claims are made.

`course.ts` owns content and starter datasets. `engine.ts` generates immutable-by-convention snapshots and the highlighted pseudocode step. `lab.tsx` plays and inspects them. `programs.ts` contains version 1 of standalone language templates. `editor.tsx` offers editing, JS formatting, copying and export. `runner.ts` starts a browser worker per invocation and `isolate.ts` runs a separate QuickJS WebAssembly context with no network, DOM or filesystem bindings. Limits: 350 ms VM interrupt deadline, 4 s worker lifetime, 12 MiB VM memory, 256 KiB stack, 3,000 log characters, 250 recorded events, 80,000 serialized output characters. This does not bound total browser memory. Local tests check output, not asymptotic complexity, code style or algorithm choice. The fixed practice examples are not secret. The main chart always runs the reference, while JavaScript emit calls populate a separate scrubber. Sorting charts scale heights relative to the minimum when negative numbers are supplied. Array, stack and queue controls edit the starting input; play traces the relevant exercise. Other languages are editable/exportable only. Java requires 10+ for local variable inference.

## Not implemented

Full language courses, general compiler services for Java, Python and C++, source-level stepping, semantic search, collaborative or cross-device accounts, full revision scheduling, concept maps, custom graph/tree canvases, recursion and backtracking, most advanced algorithms, company datasets and full contest tiers remain future work. Add new lessons with stable IDs, a generator and matching pseudocode, reference templates and tests. For non-array tasks add a typed state payload and specialized renderer instead of coercing graph or tree state into bars. Any new runtime must enforce isolation before enabling execution. Do not execute arbitrary submissions in the application process.

## Validation and references

Run `node --experimental-strip-types --test tests/traces.mjs` on Node 22.13+ for result, ordering, empty input, duplicates, negatives, index and reference checks. Typecheck with `npx next typegen` and `npm exec tsc -- --noEmit`, then `npm run build`.

All lesson prose, examples, diagrams and trace engines are original. Public GitHub repository landing pages and high-level trees were surveyed for taxonomy and layout, not vendored. This is not a full code, license or implementation audit. No repository code or problem collection was imported. Recheck licenses at a pinned revision before any reuse. Main orientation sources:

- [Pattern grouping](https://github.com/Chanda-Abdul/Several-Coding-Patterns-for-Solving-Data-Structures-and-Algorithms-Problems-during-Interviews), [Hello Algo](https://github.com/krahets/hello-algo), [Algorithm Visualizer](https://github.com/algorithm-visualizer/algorithm-visualizer).
- Language coverage: TheAlgorithms [Java](https://github.com/TheAlgorithms/Java), [Python](https://github.com/TheAlgorithms/Python), [C++](https://github.com/TheAlgorithms/C-Plus-Plus), [JavaScript Algorithms](https://github.com/trekhleb/javascript-algorithms).
- Contest and interview orientation: [CP-Algorithms](https://github.com/cp-algorithms/cp-algorithms), [USACO Guide](https://github.com/cpinitiative/usaco-guide), [Tech Interview Handbook](https://github.com/yangshun/tech-interview-handbook), [historical company links](https://github.com/liquidslr/leetcode-company-wise-problems).
