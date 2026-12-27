# Implementation report

What this repository is, what changed in the latest work, and what was verified.
Written to be checked against the code — every claim below points at something that
exists or a command you can run.

## Verification status (latest run)

- `npm run lint` — clean (eslint, zero errors/warnings)
- `npm run typecheck` — clean (`tsc --noEmit`)
- `node --experimental-strip-types --test tests/*.mjs` — **114 tests, all passing** across 24 suites
- `npm run build` — succeeds (Next 16.4.6); `/`, `/api/execute`, `/api/health`, `/api/work`
- New components render under `renderToString` without crashing (KnapsackLab, SieveLab,
  HashLab, AlgorithmIndex, SortingLab, ShortestLab, EditDistanceLab, IntervalLab)
- Production server restarted and serving on 0.0.0.0:3100; `/` returns 200

Numbers above reflect the actual latest run in this working tree. They are not
projections. Rerun them; they should reproduce.

## What was added in this slice

New executable reference traces (engine + interactive lab + tests + wiring):

- **0/1 Knapsack** (`src/app/knapsack-engine.ts`, `#knapsack`) — take/leave recurrence,
  per-cell dependency inspection, optimal-selection reconstruction. Brute-force-checked
  in tests.
- **Sieve of Eratosthenes** (`src/app/sieve-engine.ts`, `#sieve`) — p²-start elimination,
  number-grid renderer, ordered elimination counts.
- **Hash table with linear probing** (`src/app/hash-engine.ts`, `#hash`) — key mod 11,
  visible collisions and probes, load factor, duplicate handling. Insertion only.
- **Edit distance (Levenshtein)** (`src/app/edit-distance-engine.ts`, `#edit-distance`) —
  full dependency-inspected DP table, one optimal operation sequence reconstructed; the
  sequence’s cost is asserted equal to the table value, and the result is checked against
  an independent brute-force implementation.
- **Greedy activity selection** (`src/app/interval-engine.ts`, `#intervals`) — sorted-by-end
  scheduling on an interval timeline; the greedy optimum is verified by exhaustive subset
  enumeration in tests.
- **Bellman–Ford** (`src/app/shortest-path.ts`, `#shortest`) — negative directed edges,
  round-by-round relaxation with early exit, negative-cycle detection. Undirected
  negative edges are rejected; Dijkstra remains default and unchanged.
- **Shell sort and counting sort** (`src/app/sorting-engine.ts`, `#sorting`) — gap-halving
  shell passes; nonnegative-integer counting sort with a visible counts table.
  Counting sort performs zero comparisons and rejects negative values.

Platform:

- **Algorithm registry** (`src/app/algorithms.ts`) — every executable algorithm, its route,
  source file, complexity of the shipped implementation, and family. A test fails the
  build if an entry references a missing source file or an unwired route.
- **`#algorithms` index page** (`src/app/algorithm-index.tsx`) — searchable, grouped by
  family, links into the live labs.
- **`ARCHITECTURE.md`** — how the code works: engines → events → states → views, the
  sandboxed execution model, the Drizzle one-table schema, vendored collections, and
  the test philosophy.

Documentation honesty pass: SCOPE.md and README.md updated to describe exactly the above,
including what is still missing.

## Bugs found and fixed during verification

- Hash-table placement events were indistinguishable from probing events, so the
  placed-keys counter was wrong for any key that collided; events now carry a `placed`
  discriminator and the counter is exact.
- Sieve state reducer dropped earlier eliminations when striking new multiples; it now
  threads state instead of the initial snapshot.

## What remains, honestly

Unchanged from before this slice (see SCOPE.md "Not implemented" for the full list):

- Full language courses; source-level stepping of user code (JS could support it through
  QuickJS instrumentation; it is not implemented).
- Deletion, rehashing, double hashing and separate chaining for hash tables.
- Heap-based priority queue for Dijkstra.
- Further DP recurrences (coin change, LIS).
- Weighted interval scheduling (needs DP, not the greedy rule).
- Semantic search, accounts/cross-device sync, prerequisite graphs, drag-and-drop editing.
- Judge0 multi-case evaluation remains unconfigured-by-default and per-instance limited.

## Process notes

- Package lock: this repository intentionally has no lockfile; `package-lock.json` was
  removed again after local installs. `npm install` regenerates it — delete before
  committing if you run it.
- Nothing has been committed; all changes are in the working tree on the current branch.
- No third-party content was added in this slice; THIRD-PARTY-NOTICES.md is unchanged.
