import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTree, inorder, treeTrace } from '../src/app/tree-engine.ts';
import { fibonacciEvents, recursionStates } from '../src/app/recursion-engine.ts';

test('BST insertion, search and all deletion cases preserve ordering and old snapshots', () => {
 const root = buildTree([8,3,10,1,6,14,4,7,13]);
 assert.deepEqual(inorder(root),[1,3,4,6,7,8,10,13,14]);
 for (const [v, expected] of [[1,[3,4,6,7,8,10,13,14]],[14,[1,3,4,6,7,8,10,13]],[3,[1,4,6,7,8,10,13,14]],[8,[1,3,4,6,7,10,13,14]]]) {
   const trace=treeTrace(root,'delete',v); assert.deepEqual(inorder(trace.at(-1).root),expected); assert.deepEqual(inorder(root),[1,3,4,6,7,8,10,13,14]);
 }
 assert.deepEqual(inorder(treeTrace(root,'insert',5).at(-1).root),[1,3,4,5,6,7,8,10,13,14]);
 assert.match(treeTrace(root,'search',7).at(-1).message,/Found/);
 assert.match(treeTrace(root,'search',9).at(-1).message,/not in/);
 assert.deepEqual(inorder(treeTrace(null,'delete',1).at(-1).root),[]);
});

test('recursive Fibonacci events match the call stack and known results', () => {
 const expected=[0,1,1,2,3,5,8,13];
 for (let n=0;n<=7;n++) {
   const events=fibonacciEvents(n), states=recursionStates(events);
   assert.equal(states.length,events.length+1);
   assert.equal(states.at(-1).calls[0].result,expected[n]);
   assert.deepEqual(states.at(-1).stack,[]);
   for (let i=0;i<events.length;i++) if(events[i].type==='return') assert.equal(states[i].stack.at(-1),events[i].id);
   assert.deepEqual(events,fibonacciEvents(n));
 }
 assert.throws(()=>fibonacciEvents(8));
});
