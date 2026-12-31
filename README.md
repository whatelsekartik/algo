# Algoground

Explore algorithms by editing their source and stepping through their decisions. Start with a lesson, try a coding challenge, or compare the same input across implementations.

## Local setup

Use Node 22.13+ (Node 24 recommended) and npm. The lockfile records the resolved toolchain.

```sh
npm ci
npm run dev
```

Open the local URL with one of these hash routes.

| Starting point | Route |
| --- | --- |
| Guided curriculum | `#courses`, `#courses/range-shift`, `#courses/pressure-test` |
| Top 100 | `#hundred`, `#hundred/1`, `#hundred/saved`, `#hundred/notes`, `#hundred/review` |
| Visual Lab and guided catalog | `#algorithms` |
| Edit a weighted graph | `#studio/dijkstra` |
| Follow a DP dependency | `#studio/coins` |
| Inspect an edited search | `#lab/binary` |
| Explore and replay interview patterns | `#practice/patterns`, `#studio/p-reverse`, `#studio/p-knapsack` |
| Write a solution | `#practice`, `#challenge/lis` |
| Compare languages | `#languages`, `#language-focus` |
| Study patterns and contest problems | `#patterns`, `#contest` |
| Read attributed collections | `#prep`, `#cheatsheets`, `#interview-questions` |
| Browse vendored reference libraries | `#library`, `#ta-python`, `#trekhleb`, `#cp-algorithms`, `#neetcode`, `#doocs` |
| Revisit concepts | `#concept-map`, `#me` |

Use Ctrl/⌘ K to search. In a studio, tab to the playback region, then use arrow keys, Home, End and Space. Ctrl/⌘ Enter runs the editor. JavaScript works locally. A separately administered sandbox enables the other three languages. No secrets are required to build or use the guest preview.

## Top 100 practice

The ten groups use the roadmap's topic order and familiar titles. AlgoGround supplies its own prompts, examples, hints and JavaScript solutions. Some are compact teaching variants, including 4×4 Sudoku, array-encoded lists and nested trees. A pass records success on the three public cases. It does not certify correctness for every input. Keep IDs stable when editing the metadata and solution bank.

JavaScript runs in QuickJS. Python uses pinned Pyodide assets served by AlgoGround and runs in the browser. C++ (Clang/WASI) and Java (javac/TeaVM) compile and execute in browser workers and read a JSON argument array per line. No judge server is required. The 45-minute round tracks submissions across three problems. A failed check enters review immediately. A pass schedules a two-day review, then an independent review pass schedules seven days. Activity days use the device's local date. Signed-in learners can explicitly copy missing database-backed guest entries from My Learning. Existing account entries win and guest originals stay in place.

Run `node --test tests/hundred.mjs tests/courses.mjs` for content checks. With Playwright Chromium installed and a disposable local server running, use `AG_TEST_ORIGIN=http://127.0.0.1:3000 node scripts/hundred-browser.mjs` for desktop and mobile checks. The optional `CHROMIUM_PATH` selects a local browser. Run the storage integration suite only against a disposable database.

## Operations

- [Installation, runtime configuration, database migration, testing and deployment](OPERATIONS.md)
- [Feature scope and remaining gaps](SCOPE.md)
- [Execution and instrumentation architecture](ARCHITECTURE.md)
- [Validation report](IMPLEMENTATION-REPORT.md)
- [Snapshot origins and licenses](THIRD-PARTY-NOTICES.md)

The repository contains third-party readings. Review the existing distribution notices before publishing, especially the DevClub material without an upstream license.
