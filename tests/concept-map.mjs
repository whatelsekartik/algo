import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conceptGroups } from '../src/app/concept-map-data.ts';
import { course, labs } from '../src/app/course.ts';
import { patterns } from '../src/app/pattern-content.ts';
test('concept map references existing lessons, patterns and routes', () => {
 const routes=['languages','correctness','complexity','segment','sorting','linkedlist','tree','graph','shortest','recursion','dp','queens','patterns','practice','contest','me'];
 assert.equal(new Set(conceptGroups.map(g=>g.id)).size,conceptGroups.length);
 for(const group of conceptGroups) {
  assert.ok(group.description && group.links.length >= 3);
  assert.equal(new Set(group.links.map(link=>link.href)).size,group.links.length);
  for(const link of group.links) {
   assert.ok(link.label && link.relationship && link.href.startsWith('#'));
   const [page,id]=link.href.slice(1).split('/');
   if(page==='lesson') assert.ok(course.some(lesson=>lesson.id===id),link.href);
   else if(page==='lab') assert.ok(labs.includes(id),link.href);
   else if(page==='patterns' && id) assert.ok(patterns.some(pattern=>pattern.id===id),link.href);
   else assert.ok(routes.includes(page),link.href);
  }
 }
});
