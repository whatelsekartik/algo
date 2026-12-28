# Algoground implementation report

## Delivery

Built on whatelsekartik/algo at d504849ce7ddd873c86a3c661fb9606fad09140e. The implementation is on codex/algoground-studio. This is a review build. No live deployment or production database change was made.

The initial inspection covered the source tree, routes, Drizzle schema, manifests, trace engines, editor and worker, package resolution, configuration and tests. The actual checkout already included more than the original 15-unit slice. Existing specialist engines, content and routes remain available. The dependency stack is Next.js 16.4.6, React 19.2.6, TypeScript 5.9.3, CodeMirror 6 via @uiw/react-codemirror, QuickJS 0.32, Drizzle ORM 0.45.2 and pg 8.20.0. A lockfile captures resolution. No new package dependency is needed.

## Suggested review

1. Open #lab/binary. Run JavaScript, edit the emitted positions, then remove the emit calls. Compare the resulting playback and output-only state. Back to reference restores the guided run.
2. Open #studio/dijkstra. Add a vertex, edit the edges, switch the layout and change the goal. Compare the priority queue, parent pointers and chosen path. Step backward or scrub to an earlier decision.
3. In #studio/avl insert 30, 10, 20 as the input sequence and inspect the two rotations. Compare #studio/heap with its parallel array. Open #studio/dsu and watch a path shorten after union.
4. In #studio/pack change capacity from 4 to 5. Inspect cells, move to the end and explain why the chosen items changed. Try #studio/align and #studio/memo for a reconstructed subsequence and cached returns.
5. Try #challenge/coins with an incorrect constant, read the failing case and open the hint. Compare the guided solutions in #practice, the ten reference sorts in #sorting, and the language exercises under #languages.
6. Search for a company or cheat sheet. The three imported collections have original illustrated book guides with motion, a reduced-motion override, selectable step-through warm-ups and links to pinned sources. Switch to the stack warm-up and follow the exercise into the main lab. Save a note or bookmark, then reopen it through #me.

## Implementation

- The new studio registry supplies 81 editable JavaScript experiments in ten categories. Each has explanations, pseudocode, source, a task, pitfalls, complexity and published cases. The 39 guided catalog entries overlap with experiments. Counts refer to catalog entries, not unique topics.
- Deterministic event patches, checkpoints, bounded history, source highlights, state prediction and dedicated scene renderers connect code to inspection. Source and result remain distinct from built-in reference traces.
- The 17 core exercises have four language templates and multi-input evaluation. All 81 experiment challenges have separate JavaScript drafts. Checks are private learning feedback.
- Language lessons provide 111 example programs across shared and focused lessons. All 26 pattern entries include application scenarios, with ten recognition prompts. The contest ladder has five tiers. Search, the dependency view, revision and per-learner storage connect the routes.
- PostgreSQL profiles, session digests, owned entries and history supplement browser-only preview and guest mode. GitHub OAuth and the optional Judge0 adapter require operator configuration.
- The three pinned snapshot hashes matched the upstream heads retrieved during this implementation. That establishes source revisions only. Company reports remain historical and external question links have not all been audited.

## Release gates

Configure PostgreSQL, apply migrations/0001_accounts.sql and set APP_ORIGIN and GitHub OAuth credentials for accounts. Provision and protect the external runner before setting JUDGE0_URL, its token and EXECUTION_PUBLIC_GUARD_CONFIGURED. Test the provider round trip and real isolated submissions in staging. The DevClub snapshot has no upstream license recorded. Review redistribution permission before publishing.

The product still needs more advanced four-language material and projects, broader challenge equivalence and assessment coverage, additional operation modes, full accessibility and browser coverage, and production security and load validation. There is no trusted grade service. Guided labs still have some separate controllers. See [Scope](SCOPE.md) for the coverage and gap matrix, [Architecture](ARCHITECTURE.md) for the trace API, and [Operations](OPERATIONS.md) for setup and test commands.

## Validation record

| Check | Observed result |
| --- | --- |
| npm run lint and npm run typecheck | Passed. Rechecked the final budget and browser script changes with ESLint. |
| npm test with native toolchains | 222 passed, 0 failed, one opt-in database check skipped. This run preceded the three additional focused tests below. |
| npm run test:studio | 111 passed, 0 failed in the final focused run. Includes all 190 published fixtures, repeated execution, rewind and seek checks, independent comparisons and the three added tests. This suite overlaps npm test. |
| PostgreSQL integration | One passed separately against a disposable PostgreSQL instance. Applied migration twice, verified guest saves, two sessions for one account, isolation, invalid writes and logout. |
| Remote service boundary | Fail-closed configuration, status endpoint, language allowlist, caps and mocked Judge0 submission and polling passed in tests/execute-route.mjs. |
| npm run build | Passed the production build with the UI and four API handlers. |

The test environment used Node 24, Python 3, g++ and the Java 21 compiler module invoked through a javac wrapper. Native tests only ran trusted project fixtures. All synchronous workbench JavaScript examples also ran inside QuickJS. Independent checks include brute-force knapsack and LCS witnesses, substring windows, graph algorithm agreement, path compression and AVL invariants. Example coverage does not prove correctness for all inputs.

Earlier Chromium runs exposed a cold worker timeout and a slow initial page load. The VM deadline now begins at its first interrupt poll with a separate poll cap. The outer four-second worker timeout remains in place. The browser harness waits up to 30 seconds for UI assertions and reports uncaught browser errors. Slow or suspended devices can still hit execution limits.

The final production Chromium run (`npm run test:browser`) passed. It checked graph edits including weight shuffle without losing vertices, playback and reverse stepping, edited and uninstrumented JavaScript, multi-case evaluation, local persistence across reload, theme, search, DP cell dependencies, language switching, unavailable remote execution, all three reading collections, a warm-up, contest navigation, patterns, concept map and challenge feedback. All 81 studio routes returned their first expected result. Ten representative routes passed layout checks at 390 and 820 CSS pixels. This covers Chromium in emulation. Live GitHub OAuth, a hosted Judge0 deployment, real-device layouts, other browsers and a full accessibility audit remain unverified.
