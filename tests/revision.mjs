import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextRevision, parseRevision } from '../src/app/revision.ts';
test('self-assessed schedule advances, caps and resets', () => {
 const day=86400000, now=1700000000000; let state={stage:0,due:now};
 for (const days of [3,7,14,30,30]) { state=nextRevision(state,true,now); assert.equal(state.due,now+days*day); }
 state=nextRevision(state,false,now); assert.deepEqual(state,{stage:0,due:now+day});
 assert.deepEqual(parseRevision(JSON.stringify(state)),state);
});
test('invalid persisted schedules are ignored', () => {
 for (const value of ['', 'bad', '{}', '{"due":-1,"stage":0}', '{"due":2,"stage":5}', '{"due":2,"stage":1,"extra":1}']) assert.equal(parseRevision(value),null);
 assert.throws(()=>nextRevision(null,true,-1));
});
