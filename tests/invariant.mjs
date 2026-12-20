import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sumInvariantTrace } from '../src/app/invariant-engine.ts';
test('sum invariant holds before and after every iteration', () => {
 for (const input of [[], [4], [3,-1,5], [0,0,-99,99]]) {
  const frames=sumInvariantTrace(input); assert.equal(frames.length,input.length+1);
  frames.forEach((f,i) => { assert.equal(f.processed,i); assert.deepEqual(f.prefix,input.slice(0,i)); assert.equal(f.sum,input.slice(0,i).reduce((a,b)=>a+b,0)); assert.equal(f.next,input[i] ?? null); });
 }
});
