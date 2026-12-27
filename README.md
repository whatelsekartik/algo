# Algoground

An interactive computer science learning workspace. The current release is a **vertical slice**, not a complete language, DSA, interview, or competitive-programming curriculum. See [SCOPE.md](SCOPE.md) for available units and explicit limitations, [ARCHITECTURE.md](ARCHITECTURE.md) for how the code is put together, and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for vendored content.

## Run locally

Use Node.js 22.13 or later.

```sh
npm install
npm run dev
```

Open the address printed by Next.js. No environment variables are needed for the build or browser-local preview. Without a database, workspace changes are stored only in the current browser. This is not cross-device persistence or account recovery.

## Database (optional)

Set `DATABASE_URL` in the server environment to use PostgreSQL. Apply the schema before using workspace persistence. The existing `drizzle.config.json` points at a local development database; update its credentials to the target database before running `npx drizzle-kit push`. Do not commit credentials. This project currently uses schema push rather than versioned migrations. The `/api/health` endpoint checks database connectivity and reports an error without a database.

## Runtime support

JavaScript runs in an isolated QuickJS WebAssembly worker with deadlines and output/memory limits. Python, C++ and Java can run through an optional remote Judge0 CE-compatible sandbox. Without that service configured, these languages remain editable and exportable and the run button reports that execution is unavailable. Main lesson visualizations are reference traces, not automatically instrumented user code. The BFS and DFS graph lab also runs reference traces. See SCOPE for limits and implementation details.

## Checks

```sh
npm run lint
npm run typecheck
node --experimental-strip-types --test tests/*.mjs
npm run build
```

The graph trace engine generates deterministic, serializable BFS and recursive DFS events; a pure reducer produces the playback states. Language essentials can be opened from Programming Foundations or `#languages`; it covers eighteen shared topics plus four language-specific lessons per language, not complete courses. Three third-party collections are vendored at pinned revisions and served read-only in-app (see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)): the DevClub IIT Delhi SDE Intern Prep Series 2025 at `#prep` (40-day CS-fundamentals track, DSA problem-of-the-day notes with C++/Python solutions, quant puzzles, interview write-ups; no upstream license), the cheatsheets.zip developer cheat sheets from Fechin/reference at `#cheatsheets` (217 sheets, GPL-3.0), and realabbas's Big Companies Interview Questions bank at `#interview-questions` (365 companies, CC0-1.0). The Interview Preparation and Competitive Programming paths link into them. The graph UI can be reached from Visual Lab or `#graph`; the longest common subsequence DP table is at `#dp`, the 0/1 knapsack table at `#knapsack`, the binary search tree lab is at `#tree`, recursive Fibonacci is at `#recursion`, Dijkstra’s algorithm and Bellman–Ford (negative directed edges, negative-cycle detection) are at `#shortest`, the advanced sorting lab traces merge, quick, heap, shell and counting sort at `#sorting`, the Sieve of Eratosthenes is at `#sieve`, a hash table with linear probing and visible collisions is at `#hash`, an edit-distance (Levenshtein) DP lab is at `#edit-distance`, a greedy activity-selection lab with an interval timeline is at `#intervals`, and an algorithm index cataloging every executable trace with complexity notes is at `#algorithms`. N-Queens backtracking is at `#queens`. The graph editor uses validated text inputs; it is not a drag-and-drop canvas.

## Deployment

Deploy as a Next.js application (for example on Vercel). `DATABASE_URL` is optional for a browser-local preview; supply it at runtime and provision the schema for database-backed workspaces. No external code-execution service is configured by default.

### Optional isolated language runner

Public browsing and JavaScript execution do not require accounts or runner configuration. To enable remote Python, C++ and Java execution, the operator must provision and independently secure a **separate** Judge0 CE-compatible execution service, then set server-only environment variables:

- `JUDGE0_URL`: HTTPS base URL of the Judge0 API (no credentials in the URL).
- `JUDGE0_AUTH_TOKEN`: optional Judge0 `X-Auth-Token`, stored only on the server.
- `EXECUTION_PUBLIC_GUARD_CONFIGURED=true`: explicitly enables the public endpoint after the operator has configured a distributed rate limiter, request quotas and abuse monitoring at the edge and sandbox. The in-process limit is only a best-effort backstop; it is not sufficient for serverless or multi-instance deployment.

The adapter uses Judge0 default language IDs 71 (Python), 54 (C++), and 62 (Java); check that they match your installation. The service must enforce per-submission isolation, disabled networking, filesystem and process restrictions, compilation and execution timeouts, output and memory limits. The application requests resource limits and network disablement, but **cannot guarantee that a misconfigured service enforces them**. Never point it at a service that executes code directly on the Next.js host. Prevent sandbox access to internal services and metadata, and use a trusted, patched deployment. The same-origin check is not authentication or abuse protection. Budget, quota and rate-limit the anonymous endpoint before enabling it. No external sandbox was provisioned or audited by this project.

The editor sends source code and optional standard input to the configured service; do not submit secrets. Run shows actual stdout and compiler/runtime feedback, but non-JavaScript multi-case evaluation, visualization instrumentation and progress credit are not implemented.
