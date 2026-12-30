import test from "node:test";
import assert from "node:assert/strict";
import { courses } from "../src/app/courses/catalog.ts";
import {
  activityLink,
  checkKey,
  courseContext,
  currentCourse,
  format,
  passed,
  progress,
  validCheck,
} from "../src/app/courses/progress.ts";
import { course } from "../src/app/course.ts";
import { languageTopics } from "../src/app/language-content.ts";
import { experiment } from "../src/app/studio/registry.ts";
import { destinations } from "../src/app/search-index.ts";

test("the sequence covers every core lesson and every activity resolves", () => {
  const routes = new Set();
  assert.equal(new Set(courses.map((c) => c.id)).size, courses.length);
  for (const c of courses) {
    assert.ok(destinations.some((d) => d.id === "courses/" + c.id));
    assert.match(c.steps.at(-1).route, /^(solve|challenge)\//);
    for (const s of c.steps) {
      assert.ok(!routes.has(s.route), s.route);
      routes.add(s.route);
      assert.deepEqual(courseContext(activityLink(c, s).slice(1)), {
        course: c,
        step: s,
      });
      const [kind, id] = s.route.split("/");
      assert.ok(format[kind]);
      const item =
        kind === "languages"
          ? languageTopics.find((t) => t.id === id)
          : ["lesson", "solve"].includes(kind)
            ? course.find((t) => t.id === id)
            : experiment(id);
      assert.ok(item, s.route);
      if (kind === "studio" || kind === "challenge")
        assert.ok(item.examples.length > 0, s.route);
    }
  }
  for (const t of course) assert.ok(routes.has("lesson/" + t.id), t.id);
  assert.equal(courseContext("lesson/add/via/final-round"), undefined);
  assert.equal(courseContext("lesson/add/via/first-light/extra"), undefined);
  assert.equal(courseContext("lesson/add"), undefined);
});
test("each prediction has one valid answer and rejects invalid workspace records", () => {
  const results = [
    "2",
    "3",
    "4",
    "12",
    "(()",
    "18",
    "5",
    "2",
    "2",
    "3",
    "2",
    "2",
  ];
  assert.deepEqual(
    courses.map((c) => c.example.options[c.example.correct]),
    results,
  );
  for (const c of courses) {
    const key = checkKey(c);
    assert.equal(new Set(c.example.options).size, 3);
    for (const v of ["0", "1", "2", "3", "yes", "", "01"]) {
      const ok = v === String(c.example.correct);
      assert.equal(validCheck(key, v), ok);
      assert.equal(progress(c, { [key]: v }).done, Number(ok));
    }
  }
  assert.equal(validCheck("coursecheck-unknown", "0"), false);
});
test("visits and retries do not pass, and any language can earn the workshop once", () => {
  const c = courses[0],
    s = c.steps[0];
  const data = {
    "visit-add": "123",
    "quiz-0-s-values": "retry",
    "done-add": "no",
  };
  assert.equal(progress(c, data).done, 0);
  for (let i = 0; i < 4; i++) {
    data["quiz-" + i + "-s-values"] = "yes";
    assert.equal(passed(s, data), true);
    assert.equal(progress(c, data).done, 1);
    assert.equal(progress(c, data).next, c.steps[1]);
  }
});
test("resume skips work already passed but requires both predictions and coding", () => {
  const work = {};
  for (const c of courses) {
    assert.equal(currentCourse(work), c);
    for (const step of c.steps) {
      assert.equal(progress(c, work).next, step);
      const [kind, id] = step.route.split("/");
      const prefix = {
        lesson: "done-",
        languages: "quiz-1-s-",
        solve: "solved-",
        studio: "passed-",
        challenge: "cleared-",
      }[kind];
      work[prefix + id] = "yes";
    }
    assert.equal(progress(c, work).complete, false);
    work[checkKey(c)] = String(c.example.correct);
    assert.equal(progress(c, work).complete, true);
  }
  assert.equal(currentCourse(work), courses.at(-1));
});
