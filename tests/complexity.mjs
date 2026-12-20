import { test } from 'node:test';
import assert from 'node:assert/strict';
import { growthCounts } from '../src/app/complexity-model.ts';
import { trace } from '../src/app/engine.ts';
test('growth model matches the fixed-pass sort and binary search worst-case counts', () => {
 for (let n=0;n<=16;n++) {
  const values=Array.from({length:n},(_,i)=>i*2), rows=Object.fromEntries(growthCounts(n).map(r=>[r.id,r.operations]));
  assert.equal(rows.bubble,trace('bubble',values,0).at(-1).checks);
  let worst=0;
  for (let target=-1;target<=2*n;target++) worst=Math.max(worst,trace('binary',values,target).at(-1).checks);
  assert.equal(rows.binary,worst); assert.equal(rows.linear,n); assert.equal(rows.nested,n*n); assert.equal(rows.subsets,2**n);
 }
 assert.throws(()=>growthCounts(-1)); assert.throws(()=>growthCounts(17)); assert.throws(()=>growthCounts(1.5));
});
