# Algoground architecture

## Boundaries

The Next App Router serves a React client at / with hash navigation and independent Node handlers for work, authentication, remote execution and health. Keep old hashes stable. page.tsx coordinates navigation, learner state and dynamic feature imports. Large editors and interactive workspaces load on demand. finder.tsx builds a ranked search index from the catalogs, source examples and attributed reading manifests when opened. progression.tsx follows prerequisite links and the contest ladder. Original lesson data remains in course.ts.

The guided catalog in algorithms.ts describes built-in traces. The editable catalog in studio/registry.ts describes source programs. Both appear in algorithm-index.tsx. Some topics intentionally have both a guided explanation and an open experiment. Their counts overlap.

## A trace through the system

1. The studio parses a bounded JSON input against the experiment shape. Algorithm-specific checks can reject invalid inputs inside the program as well. The graph editor produces the same input schema as the text editor.
2. runner.ts creates a fresh worker. isolate.ts creates the QuickJS execution context through the single-file WASM adapter. studio/sandbox.ts constructs the program string. Only the VM evaluates it. No host callback, user-controlled HTML or dynamic import is needed to render a trace.
3. The program returns a result independently of its trace calls. Each call snapshots its payload through JSON inside the VM. readRun and validateSteps verify shape and size before data reaches the player. A partial trace is labeled. Invalid payloads, exceptions and limits produce errors.
4. studio/events.ts applies the chronological patches with advance. An omitted field persists. Supplying an empty list clears a field. The cell map is copied on a cell write. timeline stores a checkpoint every 24 events. at(0) is empty and at(k) includes k events. The player's position 0 shows the first recorded event. Reverse stepping seeks from the prior checkpoint and never reruns the source.
5. studio/player.tsx maps current state to indexed strips, memory, stack, queue, table, board, graph, tree, call diagram, ring and geometry views. Tables follow the cell dependency graph with a visited set. History displays a window of up to 50 events. Playback timers clean up when paused or unmounted.
6. The experiment keeps the exact input and source for each replay. Source highlights point to hook calls. A changed draft invalidates the matching highlight. Pseudocode belongs to the reference source. An output-only run has no invented steps. Saved drafts are never auto-executed on initial navigation. Studio opens with a labeled reference run.

## Writing an instrumented program

A studio program defines solve(input). Return JSON-compatible data. Use finite numbers, strings, booleans or null in the visualization. The hook signature is `trace(type, message, patch, step, cell?)`. Step is the one-based pseudocode row, or zero for none. A minimal example follows.

```js
function solve(values) {
  let sum = 0
  trace("start", "Begin at zero", {values, vars: {sum}}, 1)
  for (let i = 0; i < values.length; i++) {
    sum += values[i]
    trace("add", "Include position " + i, {active: [i], vars: {i, sum}}, 2)
  }
  trace("return", "All entries included", {active: [], vars: {sum}}, 3)
  return sum
}
```

| Patch fields | Meaning |
| --- | --- |
| values, active, fixed, labels, aux | Sequence, highlighted and settled positions, captions and scratch storage |
| nodes, edges, directed, points | Node labels, [from,to,weight?] tuples, orientation and optional coordinates |
| current, visited, selected, rejected | Current and visited node indices, accepted and discarded edge indices |
| rows, cols, board | Named axes and optional whole board |
| vars, stack, queue | Named scalar or scalar-list snapshots and ordered containers |

A table update uses a fifth argument, for example `{at:[0,2],value:3,deps:[[0,1]]}`. Emit the predecessor before its consumer. Arrays and variable objects replace the corresponding field as a unit.

The original labs call solve(array,target). Their shorthand is `emit(array, ...activeIndices)` or `emit(array, {type, message, vars, fixed, line}, ...activeIndices)`. The CodeMirror line comes from the VM stack when available. A hook inside a helper highlights the helper. Uninstrumented code, execution in another language and native debugger state cannot be inferred from these events. The C++ lifetime experiment is an explicit model with symbolic allocations.

## Resource and trust limits

QuickJS receives 12 MiB of memory, a 256 KiB stack and an 850 ms interrupt budget measured from the first VM poll, with a second cap of 1,200 interrupt polls. Polls are an engine-specific work bound, not individual instructions. A 4-second worker watchdog covers startup and hangs. Source is limited to 40,000 characters. The studio input cap is 4,096 characters. The trace stops recording after 1,600 events or 320,000 serialized event characters. Logs clip to 3,000 characters. The wrapper rejects a combined result at 400,000 characters. For large traces reduce the input or emit fewer snapshots. Replaying a recorded event list is deterministic. A modified program that reads time or randomness may create a different list next run.

evaluation.ts builds practice fixtures, compares against the guided engine and adapts the final example entry point of Python, C++ and Java templates for batch evaluation. The remote service handles arbitrary programs separately through /api/execute. See OPERATIONS.md for provisioning. Reported solves and checks are learning signals stored by the learner. A trusted assessment would require a separate server-controlled judging protocol and private tests.

## Storage and identity

Database-free preview uses a browser-local workspace. With PostgreSQL, the anonymous cookie identifies only a guest row namespace. OAuth uses state and S256 PKCE with a ten-minute callback cookie. A numeric GitHub ID owns the profile. A random session key is stored in an HttpOnly SameSite=Lax cookie, Secure in production. The database stores a digest with a fourteen-day expiry. Reads verify the session and writes also check the expected account to catch stale tabs. The server derives ownership from the session, never the posted login.

The migration separates guest activity, profiles, sessions, per-topic entries and account history. Each bounded entry has an owner, kind, topic and variant. The work API validates the permitted keys and their content. History records selected learning actions, with the latest 30 returned on load. It does not retain raw execution events. Revision stages use 1, 3, 7, 14 and 30 days. No third-party analytics script is required.

## Extending the catalog

Use define in studio/model.ts to specify a category, renderer, prerequisite links and input instructions. Supply the intuition, mechanics, pitfall, experiment task, complexity, pseudocode, executable JavaScript and at least two independently calculated example pairs. Export the records through studio/registry.ts. Add semantic input checks and any special controls to model.ts and operations.tsx. Reuse an existing scene whenever it can show the actual decisions. Add fields to the validator before consuming new patch types. Add independent boundary and invariant tests in tests/studio.mjs. The registry feeds search, discovery, challenge mode, dependency navigation and browser smoke tests automatically.

For imported readings maintain the pinned revision, license notice and manifest together. vendor-md.tsx renders Markdown, resolves known local links and keeps the upstream source accessible. reading.tsx provides original animated illustrations and selectable guided warm-ups. Those exercises are separate from the third-party article and never execute imported code.
