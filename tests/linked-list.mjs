import { test } from "node:test";
import assert from "node:assert/strict";
import { listFromValues, listTrace } from "../src/app/list-engine.ts";
function values(state) { const out = []; let id = state.head; const seen = new Set(); while (id !== null) { assert.ok(!seen.has(id)); seen.add(id); const n = state.nodes.find(x => x.id === id); assert.ok(n); out.push(n.value); id = n.next; } return out; }
test("linked list insertion, deletion and reversal retain correct links", () => {
 const original = listFromValues([4, 4, 8]);
 const inserted = listTrace(original, {kind:"insert",index:1,value:2}).at(-1);
 assert.deepEqual(values(original), [4,4,8]); assert.deepEqual(values(inserted), [4,2,4,8]);
 const deleted = listTrace(inserted, {kind:"delete",index:0}).at(-1);
 assert.deepEqual(values(deleted), [2,4,8]);
 const reversed = listTrace(deleted, {kind:"reverse"}).at(-1);
 assert.deepEqual(values(reversed), [8,4,2]);
 assert.deepEqual(listTrace(deleted, {kind:"reverse"}), listTrace(deleted, {kind:"reverse"}));
});
test("empty and single-node edge cases", () => {
 const empty = listFromValues([]);
 assert.deepEqual(values(listTrace(empty,{kind:"reverse"}).at(-1)), []);
 const single = listTrace(empty,{kind:"insert",index:0,value:7}).at(-1);
 assert.deepEqual(values(listTrace(single,{kind:"delete",index:0}).at(-1)), []);
 assert.throws(() => listTrace(empty,{kind:"delete",index:0}));
});
