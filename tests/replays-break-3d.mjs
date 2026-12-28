import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analyzeOverlap,
  canonicalKey,
  countOccurrences,
  cellStatus,
} from "../src/app/studio/overlap.ts";
import {
  findFailureFrame,
  firstDivergence,
  generateEdgeCases,
  pickBreakCandidate,
  withinSandboxBounds,
} from "../src/app/failure.ts";
import {
  validateReplayPayload,
  encodeSharePayload,
  decodeSharePayload,
} from "../src/app/replay-model.ts";
import {
  tableToTerrain,
  callsToCity,
  cellHeight,
} from "../src/app/studio/layout3d.ts";
import { timeline } from "../src/app/studio/events.ts";

const step = (type, message, patch = {}, cell) => ({
  type,
  message,
  source: 1,
  line: 1,
  patch,
  ...(cell ? { cell } : {}),
});

/* ---------------- overlap / canonical keys ---------------- */

test("canonical key normalizes args and object key order", () => {
  assert.equal(canonicalKey("fib", [5]), canonicalKey(" fib ", [5]));
  assert.equal(
    canonicalKey("f", [{ b: 1, a: 2 }]),
    canonicalKey("f", [{ a: 2, b: 1 }]),
  );
  assert.notEqual(canonicalKey("fib", [5]), canonicalKey("fib", [6]));
});

test("countOccurrences separates compute, recompute and cache hits", () => {
  const a = countOccurrences([
    { fn: "fib", args: [3] },
    { fn: "fib", args: [2] },
    { fn: "fib", args: [2], hit: true },
    { fn: "fib", args: [2] },
    { fn: "fib", args: [3] },
  ]);
  assert.deepEqual(
    a.occurrences.map((o) => o.status),
    ["compute", "compute", "hit", "recompute", "recompute"],
  );
  assert.deepEqual(a.counts, {
    total: 5,
    unique: 2,
    recomputed: 2,
    cacheHits: 1,
    callsSaved: 1,
  });
});

test("analyzeOverlap reads tree tags, table cells and hit markers", () => {
  const steps = [
    step("call", "down", {
      nodes: ["fib(3)"],
      edges: [],
      current: [0],
    }),
    step("call", "down", {
      nodes: ["fib(3)", "fib(2)"],
      edges: [[0, 1]],
      current: [1],
    }),
    step("call", "cache hit for fib(2)", {
      nodes: ["fib(3)", "fib(2)", "fib(2)"],
      edges: [
        [0, 1],
        [0, 2],
      ],
      current: [2],
    }),
    step("fill", "cell", {}, { at: [1, 1], value: 3, deps: [[0, 1]] }),
    step("fill", "cell again", {}, { at: [1, 1], value: 3, deps: [[0, 1]] }),
    step("fill", "reader", {}, { at: [2, 1], value: 5, deps: [[1, 1], [0, 1]] }),
  ];
  const a = analyzeOverlap(steps);
  assert.equal(a.counts.total, 6);
  assert.equal(a.counts.cacheHits, 1);
  assert.equal(a.counts.recomputed, 1);
  assert.equal(a.byStep.get(2), "hit");
  assert.equal(a.nodeMarks.get(2), "hit");
  assert.equal(cellStatus(a, "1,1"), "recompute");
  assert.equal(a.cellReads.get("0,1"), 3);
});

test("shared table cells are marked when read by >= 2 later cells", () => {
  const steps = [
    step("base", "b", {}, { at: [0, 0], value: true, deps: [] }),
    step("fill", "f", {}, { at: [1, 0], value: true, deps: [[0, 0]] }),
    step("fill", "f", {}, { at: [2, 0], value: true, deps: [[1, 0], [0, 0]] }),
  ];
  const a = analyzeOverlap(steps);
  assert.equal(cellStatus(a, "0,0"), "shared");
  assert.equal(cellStatus(a, "2,0"), "compute");
});

/* ---------------- failure frame selection ---------------- */

test("findFailureFrame picks exception before assertion before limit", () => {
  const frames = [
    { type: "visit", message: "ok" },
    { type: "assert", message: "invariant broken" },
    { type: "throw", message: "IndexError: list index out of range" },
  ];
  assert.equal(findFailureFrame(frames).index, 2);
  assert.equal(findFailureFrame(frames.slice(0, 2)).index, 1);
  assert.equal(
    findFailureFrame([{ type: "visit", message: "running" }], {
      truncated: true,
    }).index,
    0,
  );
  assert.equal(findFailureFrame([{ type: "visit", message: "fine" }]), null);
  assert.equal(findFailureFrame([]), null);
});

test("firstDivergence finds the first departing arena step", () => {
  const expected = [
    { message: "start", result: undefined },
    { message: "merge", result: "done" },
  ];
  const broken = [
    { message: "start", result: undefined },
    { message: "merge differently", result: "wrong" },
  ];
  assert.equal(firstDivergence(broken, expected).index, 1);
  const same = expected.map((s) => ({ ...s }));
  assert.equal(firstDivergence(same, expected).index, 1); // final frame fallback
});

/* ---------------- break-your-code generator + picker ---------------- */

test("edge cases stay inside sandbox bounds and cover the shapes", () => {
  const cases = generateEdgeCases({ nums: [3, 1, 2], target: 4 });
  const names = cases.map((c) => c.name);
  for (const want of [
    "empty",
    "single",
    "all-duplicates",
    "sorted",
    "reverse-sorted",
    "alternating-peaks",
    "skewed-deep",
    "small-stress",
  ])
    assert.ok(names.includes(want), want + " generated");
  for (const c of cases) {
    assert.ok(withinSandboxBounds(c.input), c.name + " within bounds");
    assert.ok(JSON.stringify(c.input).length <= 4096);
  }
  const by = Object.fromEntries(cases.map((c) => [c.name, c.input.nums]));
  assert.deepEqual(by.empty, []);
  assert.deepEqual(by.single, [3]);
  assert.deepEqual(by.sorted, [1, 2, 3]);
  assert.deepEqual(by["reverse-sorted"], [3, 2, 1]);
  assert.deepEqual(generateEdgeCases(42), []);
  assert.equal(withinSandboxBounds({ a: Array(101).fill(1) }), false);
});

test("pickBreakCandidate prefers smallest failing, else worst frames", () => {
  const results = [
    { name: "stress", input: { nums: [1, 2, 3, 4, 5, 6, 7, 8] }, failed: true, frames: 900 },
    { name: "empty", input: { nums: [] }, failed: true, frames: 3 },
    { name: "sorted", input: { nums: [1] }, failed: false, frames: 50 },
  ];
  assert.equal(pickBreakCandidate(results), 1);
  const calm = results.map((r) => ({ ...r, failed: false }));
  assert.equal(pickBreakCandidate(calm), 0); // worst frames when nothing fails
  assert.equal(pickBreakCandidate([]), -1);
});

/* ---------------- replay validation + hash fallback ---------------- */

const good = {
  kind: "arena",
  targetId: "trap",
  title: "Trap race",
  codeSnapshot: "",
  inputJson: "[0,1,0,2]",
  statsJson: "{\"ops\":6}",
};

test("replay validator enforces kind, target and JSON bounds", () => {
  assert.equal(validateReplayPayload(good).ok, true);
  assert.equal(validateReplayPayload({ ...good, kind: "video" }).ok, false);
  assert.equal(validateReplayPayload({ ...good, targetId: "../x" }).ok, false);
  assert.equal(
    validateReplayPayload({ ...good, inputJson: JSON.stringify({ a: Array(200).fill(1) }) }).ok,
    false,
  );
  assert.equal(
    validateReplayPayload({ ...good, inputJson: "{\"x\":".repeat(100) }).ok,
    false,
  );
  assert.equal(validateReplayPayload({ ...good, title: "x".repeat(200) }).ok, false);
  let deep = 1;
  for (let i = 0; i < 8; i++) deep = { d: deep };
  assert.equal(
    validateReplayPayload({ ...good, inputJson: JSON.stringify(deep) }).ok,
    false,
  );
});

test("hash fallback round-trips small payloads and refuses huge ones", () => {
  const token = encodeSharePayload(good);
  assert.ok(token);
  const back = decodeSharePayload(token);
  assert.equal(back.ok, true);
  assert.deepEqual(back.payload, good);
  assert.equal(
    encodeSharePayload({ ...good, codeSnapshot: "x".repeat(20000) }),
    null,
  );
  assert.equal(decodeSharePayload("!!!not-base64!!!").ok, false);
});

/* ---------------- 3D layout geometry ---------------- */

test("table terrain scales heights and marks the backtrack ridge", () => {
  const steps = [
    step("base", "b", { rows: ["∅", "#0"], cols: [0, 1, 2] }, {
      at: [0, 0],
      value: 0,
      deps: [],
    }),
    step("fill", "f", {}, { at: [1, 1], value: 5, deps: [[0, 0]] }),
    step("fill", "f", {}, { at: [1, 2], value: 9, deps: [[1, 1], [0, 2]] }),
  ];
  const s = timeline(steps).at(3);
  const t = tableToTerrain(s);
  assert.ok(t);
  assert.equal(t.rows, 2);
  assert.equal(t.cols, 3);
  const peak = t.cells.find((c) => c.r === 1 && c.c === 2);
  const base = t.cells.find((c) => c.r === 0 && c.c === 0);
  assert.ok(peak.height > base.height);
  assert.equal(peak.active, true);
  assert.equal(peak.ridge, true);
  assert.equal(t.cells.find((c) => c.r === 1 && c.c === 1).ridge, true);
  assert.equal(cellHeight(true), 1);
  assert.equal(cellHeight(null), 0);
  assert.equal(cellHeight("#0"), 0);
});

test("calls city stacks duplicate subproblems and orders by leaf", () => {
  const city = callsToCity(
    ["fib(3)", "fib(2)", "fib(1)", "fib(2)", "fib(1)"],
    [
      [0, 1],
      [1, 2],
      [0, 3],
      [3, 4],
    ],
  );
  assert.ok(city);
  const dup = city.columns.filter((c) => c.key.endsWith("([2])"));
  assert.equal(dup.length, 2);
  assert.equal(dup[0].duplicates, 1);
  assert.equal(dup[1].stack, 1);
  assert.equal(city.columns[0].z, 0);
  assert.equal(city.columns[2].z, 2);
  assert.ok(city.columns[2].x < city.columns[4].x);
  assert.equal(callsToCity([], []), null);
});
