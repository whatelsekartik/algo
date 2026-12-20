import { test } from "node:test";
import assert from "node:assert/strict";
import { trace } from "../src/app/engine.ts";

test("insertion sort traces comparisons and exchanges in order", () => {
  const steps = trace("insertion", [5, 2, 4], 0);
  assert.deepEqual(steps.filter(s => s.message.startsWith("Swap")).map(s => s.a), [[2, 5, 4], [2, 4, 5]]);
  assert.deepEqual(steps.at(-1).result, [2, 4, 5]);
  assert.equal(steps.at(-1).checks, 3);
  assert.equal(steps.at(-1).swaps, 2);
});
test("insertion sort handles boundaries and sorted sequences", () => {
  for (const input of [[], [7], [-1, -1, 0], [3, 2, 1], [0, -99, 99, 0]]) {
    const original = [...input], steps = trace("insertion", input, 0);
    assert.deepEqual(input, original);
    assert.deepEqual(steps.at(-1).result, [...input].sort((a,b) => a-b));
    assert.deepEqual(steps, trace("insertion", input, 0));
    if (input.every((n, i) => !i || input[i-1] <= n)) assert.equal(steps.at(-1).checks, Math.max(0, input.length-1));
  }
});
