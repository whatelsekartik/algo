import { test } from "node:test";
import assert from "node:assert/strict";
import { trace } from "../src/app/engine.ts";

test("lower and upper bounds bracket all duplicates", () => {
  for (const [array, target] of [[[], 4], [[1], 1], [[1, 3, 3, 7], 3], [[2, 2, 2], 2], [[-3, 0, 8], -4], [[-3, 0, 8], 9]]) {
    const lower = trace("lower", array, target).at(-1).result;
    const upper = trace("upper", array, target).at(-1).result;
    assert.equal(lower, array.filter(v => v < target).length);
    assert.equal(upper, array.filter(v => v <= target).length);
    assert.equal(upper - lower, array.filter(v => v === target).length);
    assert.deepEqual(trace("upper", array, target), trace("upper", array, target));
  }
});
