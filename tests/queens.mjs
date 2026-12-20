import { test } from "node:test";
import assert from "node:assert/strict";
import { queensEvents, queensStates } from "../src/app/queens-engine.ts";

test("N-Queens finds valid first solutions or proves no solution for small boards", () => {
  for (const n of [1,2,3,4,5,6]) {
    const events=queensEvents(n), states=queensStates(events), final=states.at(-1);
    assert.deepEqual(events,queensEvents(n));
    assert.equal(final.complete,true);
    assert.equal(final.found, ![2,3].includes(n));
    if (final.found) {
      assert.equal(final.queens.length,n);
      for (let i=0;i<n;i++) for (let j=i+1;j<n;j++) {
        const a=final.queens[i], b=final.queens[j];
        assert.notEqual(a.row,b.row); assert.notEqual(a.col,b.col);
        assert.notEqual(Math.abs(a.row-b.row),Math.abs(a.col-b.col));
      }
    } else assert.deepEqual(final.queens,[]);
    for (let i=0;i<events.length;i++) if(events[i].type==='place') assert.equal(states[i].conflicts.length,0);
  }
  assert.throws(()=>queensEvents(0)); assert.throws(()=>queensEvents(7));
});
