import { test } from "node:test";
import assert from "node:assert/strict";
import { contestModules } from "../src/app/contest-content.ts";
import { course, labs } from "../src/app/course.ts";
test("contest starter examples point to real lessons and labs", () => {
  assert.equal(new Set(contestModules.map(m => m.id)).size, contestModules.length);
  for (const m of contestModules) {
    assert.ok(course.some(c => c.id === m.lesson));
    assert.ok(labs.includes(m.lab));
    assert.ok(m.answer >= 0 && m.answer < m.choices.length);
    for (const field of [m.prompt, m.walkthrough, m.reasoning, m.edge, m.feedback]) assert.ok(field.length > 15);
  }
});
