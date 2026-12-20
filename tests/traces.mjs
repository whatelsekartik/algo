// Run with Node 22.13+ and --experimental-strip-types.
import { test } from "node:test";
import assert from "node:assert/strict";
import { trace, pseudo } from "../src/app/engine.ts";
import { course, sample } from "../src/app/course.ts";
import { program } from "../src/app/programs.ts";
const total = (a) => a.reduce((s, v) => s + v, 0);
const sorted = (a) => a.slice().sort((x, y) => x - y);
const expected = {
  add: (a, t) => (a[0] ?? 0) + t,
  sum: total,
  count: (a, t) => a.filter((v) => v > t).length,
  array: (a) => (a.length ? Math.max(...a) : 0),
  stack: (a) => a.slice().reverse(),
  queue: (a) => a.slice(1).concat(a.slice(0, 1)),
  linear: (a, t) => a.indexOf(t),
  binary: (a, t) => a.indexOf(t),
  lower: (a, t) => a.filter((v) => v < t).length,
  upper: (a, t) => a.filter((v) => v <= t).length,
  selection: sorted,
  insertion: sorted,
  bubble: sorted,
  fib: (a) =>
    [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377][a.length],
  pair: (a, t) => Number(a.some((v, i) => a.slice(i + 1).includes(t - v))),
  prefix: (a) => [0, ...a.map((_, i) => total(a.slice(0, i + 1)))],
  window: (a) =>
    a.length < 3
      ? 0
      : Math.max(...a.slice(2).map((_, i) => total(a.slice(i, i + 3)))),
};
for (const { id } of course)
  test(id, () => {
    for (const [a, t] of [
      sample(id),
      [[], 0],
      [[1], 0],
      [[-5, -4, -3, -2], -3],
      [[1, 2, 2, 3], 2],
      [[0, 0, 0], 0],
      [[1, 3, 4, 6, 7, 10], 13],
      [[-99, 0, 99], 99],
    ]) {
      const original = a.slice(),
        events = trace(id, a, t),
        result = events.at(-1).result;
      assert.deepEqual(a, original);
      assert.deepEqual(events, trace(id, a, t));
      for (const e of events) {
        assert.ok(pseudo[id][e.line]);
        for (const index of e.active)
          assert.ok(index >= 0 && index < e.a.length);
      }
      if (id === "binary" && a.includes(t)) assert.equal(a[result], t);
      else assert.deepEqual(result, expected[id](a, t));
      // Only the project's static reference implementation, never user code.
      const reference = Function(
        "emit",
        program(id, 0, a, t) + ";return solve",
      )(() => {});
      assert.deepEqual(reference(a.slice(), t), result);
      if (id === "bubble" || id === "selection")
        assert.equal(
          events.at(-1).checks,
          (a.length * (a.length - 1)) / 2 || 0,
        );
    }
  });
test("bubble mutation order", () => {
  const s = trace("bubble", [3, 1, 2], 0);
  assert.deepEqual(
    s.slice(0, 4).map((f) => f.a),
    [
      [3, 1, 2],
      [1, 3, 2],
      [1, 3, 2],
      [1, 2, 3],
    ],
  );
});
test("binary elimination", () => {
  const s = trace("binary", [1, 2, 3, 4, 5], 5);
  assert.deepEqual(s[1].fixed, [0, 1, 2]);
  assert.deepEqual(s[2].active, [3]);
});
