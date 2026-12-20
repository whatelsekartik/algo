import { test } from 'node:test';
import assert from 'node:assert/strict';
import { segmentTrace } from '../src/app/segment-engine.ts';
test('range queries match direct sums and preserve immutable snapshots', () => {
 for (let n=1;n<=16;n++) {
  const a=Array.from({length:n},(_,i)=>(i*11%19)-9);
  for (let l=0;l<n;l++) for(let r=l;r<n;r++) {
   const frames=segmentTrace(a,{type:'query',left:l,right:r});
   assert.equal(frames.at(-1).result,a.slice(l,r+1).reduce((s,v)=>s+v,0));
   assert.equal(frames[0].nodes.find(x=>x.index===1).sum,a.reduce((s,v)=>s+v,0));
  }
 }
});
test('point updates rebuild ancestors without mutating input or earlier frames', () => {
 for(let n=1;n<=16;n++) for(let i=0;i<n;i++) {
  const a=Array.from({length:n},(_,j)=>j), before=[...a], frames=segmentTrace(a,{type:'update',index:i,value:-9});
  const b=[...a]; b[i]=-9; assert.deepEqual(a,before);
  assert.equal(frames[0].nodes.find(x=>x.index===1).sum,a.reduce((s,v)=>s+v,0));
  assert.equal(frames.at(-1).nodes.find(x=>x.index===1).sum,b.reduce((s,v)=>s+v,0));
  assert.equal(frames.at(-1).nodes.find(x=>x.left===i&&x.right===i).sum,-9);
 }
 assert.throws(()=>segmentTrace([],{type:'query',left:0,right:0}));
 assert.throws(()=>segmentTrace([1],{type:'query',left:1,right:0}));
 assert.throws(()=>segmentTrace([1],{type:'update',index:0,value:NaN}));
});
