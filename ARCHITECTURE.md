# Algoground architecture

This document describes what the code actually is, not an aspirational design.
Everything referenced here exists in the repository at this commit.

## Shape of the app

A single Next.js 16 (App Router) site, prerendered statically except for three
dynamic API routes. Client-side navigation is hash-based; the route table lives in
`src/app/page.tsx` (`page`, `slug` parsed from `location.hash`). There is no
server-side routing state — every route is a view over the same client bundle.

```
src/app/
  page.tsx            route table, tab bar, global search, cross-links
  layout.tsx          fonts, metadata
  globals.css         all styles (no framework runtime)
  course.ts           the 17 curriculum units: content, datasets, quizzes
  engine.ts           Frame[] reference traces for array/search/sort/fib/etc.
  *-engine.ts         one typed event engine per specialized lab (see below)
  *.tsx               view components (labs, vendored viewers, pages)
  algorithms.ts       registry of every executable algorithm + validator
  programs.ts         starter templates for JS/Python/C++/Java practice code
  runner.ts           browser-side worker orchestration
  isolate.ts          QuickJS WebAssembly sandbox (JS only)
  api/work/route.ts   workspace persistence (PostgreSQL via Drizzle, 1 table)
  api/execute/route.ts optional Judge0-compatible proxy for Python/C++/Java
  api/health/route.ts database reachability check
  db/schema.ts        Drizzle schema: `activity(learner, item, value, updated)`
  cheatsheets-data.ts / interview-questions-data.ts / prep-series-data.ts
                      generated indexes for the three vendored collections
  vendor-md.tsx       shared vendored-markdown renderer (in-app links only)
public/               vendored collections (see THIRD-PARTY-NOTICES.md)
tests/                node:test suites run with --experimental-strip-types
scripts/              vendor data generators
```

## Visualization engine pattern

Every visualization in the app is a **deterministic reference trace**:

1. An *engine* module computes a list of typed, serializable events
   (`GraphEvent`, `SortEvent`, `LcsEvent`, `KnapsackEvent`, `SieveEvent`, …).
2. A reducer materializes `states[]` — a snapshot of everything the view may show
   at each event index. States are plain immutable-by-convention objects.
3. A view component steps through `states[]` (play/pause/seek/speed/timeline).
   No simulation logic lives in views; views only render states and dispatch seeks.

This is why the labs are testable: engines are pure functions. `node --test`
asserts exact final arrays, event-to-state accounting, determinism, and
brute-force equivalence (e.g. the knapsack trace is checked against exhaustive
enumeration of subsets).

**Trace honesty.** Traces are of the lab's reference engine, never of code the
user edited. Source-level stepping of arbitrary user code is not implemented and
is not claimed anywhere in the UI or docs.

### Event-flow summary

```
input ──▶ engine(input) ──▶ Event[] ──▶ toStates(Event[]) ──▶ State[]
                                        (pure, tested)          │
                                                                ▼
                                              view renders states[i], i ∈ [0..last]
```

### Why not coerce everything into the array chart

One program, several families of specialized renderers: array/bar charts (`lab.tsx`), DP tables (`lcs-engine.ts`, `knapsack-engine.ts`, `edit-distance-engine.ts`), weighted graphs (`shortest-path.ts`), unweighted graphs (`graph-engine.ts`), trees (`segment-engine.ts`, tree lab), call trees (`recursion-engine.ts`), linked structures (`list-engine.ts`), boards (`queens-engine.ts`), number lines (`sieve-engine.ts`), bucket arrays (`hash-engine.ts`), interval timelines (`interval-engine.ts`). Non-array domains get typed payloads and dedicated renderers; the shared `Frame`/chart is for array-like state only.

## Algorithm registry

`src/app/algorithms.ts` enumerates every executable algorithm with its route,
source file, complexity of the shipped implementation, family, and
`traceKind: "reference-trace"`. `tests/new-engines.mjs` fails if:

- any definition is invalid or duplicated (`validateRegistry`),
- an entry points at a missing source file,
- an entry's route is not wired in `page.tsx`.

## Execution system

Two paths, both deliberately isolated from the Node process:

**JavaScript — in browser.** `runner.ts` spawns a dedicated `Worker`; the worker
owns a QuickJS WebAssembly context (`isolate.ts`). Limits in force: 350 ms VM
interrupt deadline, 4 s worker lifetime, 12 MiB VM memory, 256 KiB stack,
3,000 logged characters, 250 recorded events, 80,000 serialized result characters.
No network, DOM or filesystem bindings exist in the VM. This does not bound total
browser memory and is not a general sandbox for hostile code at scale.

**Python/C++/Java — optional remote.** `api/execute/route.ts` is a locked-down
proxy to a Judge0-compatible isolated service. The client never supplies a
language ID (fixed map), bodies are capped, per-instance submissions are backstopped
(15/min/instance — not a distributed limiter), and output is truncated. Without
`JUDGE0_URL` configured the route reports itself unavailable and the UI offers
edit/export only. Multi-case evaluation is not implemented.

## Workspace persistence

One table. `activity(learner, item, value, updated)` with a composite primary key;
`value` is a small text payload (progress, notes, bookmarks, revision queue).
Drizzle schema in `src/db/schema.ts`; apply with `npx drizzle-kit push` and set
`DATABASE_URL`. Without a reachable database the app falls back to browser-local
storage; the health endpoint reports database reachability and is the readiness probe.

There is no account system: one HTTP-only cookie identifies a browser workspace.
Cross-device sync, recovery, revocation and abuse protection are not implemented.

## Vendored collections

Three pinned third-party collections ship in-app, rendered read-only from
`public/` by `vendor-md.tsx`: DevClub IIT Delhi Intern-Prep-Series-25 (prep),
Fechin/reference cheatsheets (217 sheets, GPL-3.0), realabbas/big-companies-interview-questions
(364 companies, CC0-1.0). Links inside vendored documents are rewritten to in-app
routes; nothing is fetched from the network at runtime. See THIRD-PARTY-NOTICES.md
for exact pins, licenses and modification notes.

## Testing

`node --experimental-strip-types --test tests/*.mjs` — 24 suites. Core style:
pure engine assertions (exact outputs, determinism, equivalence to brute force),
plus source-wiring assertions (registry routes exist in `page.tsx`, notice pins
match vendored trees). `npm run lint` (eslint) and `npm run typecheck` (tsc) must
also be clean; `npm run build` must succeed. Browser-level interaction is verified
by SSR rendering checks and manual curl against the production server; there is no
Playwright suite.
