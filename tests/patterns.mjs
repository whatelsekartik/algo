import { test } from 'node:test';
import assert from 'node:assert/strict';
import { patterns, patternChallenges } from '../src/app/pattern-content.ts';
import { course, labs } from '../src/app/course.ts';
test('pattern catalog and exercises have unique, meaningful, connected entries', () => {
 assert.equal(patterns.length,26); assert.equal(new Set(patterns.map(p=>p.id)).size,patterns.length);
 for (const p of patterns) {
  for (const field of [p.name,p.signal,p.mechanism,p.complexity,p.caution]) assert.ok(field.length > 8);
  if (p.related) assert.ok(course.some(c=>c.id===p.related));
  if (p.lab?.startsWith('lab/')) assert.ok(labs.includes(p.lab.slice(4)));
  else if (p.lab) assert.ok(['linkedlist','graph','queens','recursion','dp','tree'].includes(p.lab));
 }
 for (const c of patternChallenges) {
  assert.ok(c.choices.includes(c.correct)); assert.equal(new Set(c.choices).size,c.choices.length);
  assert.ok(c.choices.every(id=>patterns.some(p=>p.id===id))); assert.ok(c.explanation.length > 15);
 }
});
