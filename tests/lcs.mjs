import { test } from "node:test";
import assert from "node:assert/strict";
import { lcsTrace, lcsTable } from "../src/app/lcs-engine.ts";
function isSubsequence(s, t) { let i = 0; for (const c of t) if (s[i] === c) i++; return i === s.length; }
test("LCS handles empty, disjoint, repeated and matching input", () => {
  for (const [a,b,length] of [["", "", 0], ["A", "", 0], ["", "ABC", 0], ["A", "A", 1], ["ABC", "DEF", 0], ["ABCBDAB", "BDCABA", 4], ["AAAA", "AA", 2], ["ABC", "ABC", 3]]) {
    const trace = lcsTrace(a,b), table = lcsTable(trace, trace.events.length);
    assert.equal(trace.result.length, length);
    assert.equal(table[a.length][b.length], length);
    assert.ok(isSubsequence(trace.result, a) && isSubsequence(trace.result, b));
    assert.equal(trace.events.length, a.length * b.length);
    assert.deepEqual(trace, lcsTrace(a,b));
  }
});
test("LCS trace exposes only previously computed dependencies", () => {
  const trace = lcsTrace("ABA", "BAA");
  for (let i = 0; i < trace.events.length; i++) {
    const event = trace.events[i], before = lcsTable(trace, i), after = lcsTable(trace, i+1);
    assert.equal(before[event.cell[0]][event.cell[1]], null);
    assert.equal(after[event.cell[0]][event.cell[1]], event.value);
    for (const [r,c] of event.dependencies) assert.notEqual(before[r][c], null);
  }
  assert.deepEqual(trace.events[0].dependencies, [[0,1], [1,0]]);
  assert.deepEqual(trace.events[1].dependencies, [[0,1]]);
});
