import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  trapOptimal,
  trapBrute,
  trapBroken,
  parseTrapInput,
  intervalsOptimal,
  intervalsBrute,
  intervalsBroken,
  parseIntervalsInput,
  courseKahn,
  courseBrute,
  COURSE_PRESETS,
} from "../src/app/pattern-race-engine.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const last = (steps) => steps.at(-1);

test("arena trap: brute and optimal agree, broken disagrees, optimal is cheaper", () => {
  const heights = parseTrapInput("0,1,0,2,1,0,1,3,2,1,2,1");
  const opt = trapOptimal(heights);
  const brute = trapBrute(heights);
  const broken = trapBroken(heights);
  assert.equal(last(opt).total, 6);
  assert.equal(last(brute).total, 6);
  assert.notEqual(last(broken).total, 6);
  assert.ok(last(brute).ops > last(opt).ops * 4, "brute force should do far more work");
  assert.equal(last(opt).done, true);
  assert.match(last(opt).result, /Total trapped: 6/);
});

test("arena trap: custom inputs parse and validate", () => {
  assert.equal(last(trapOptimal(parseTrapInput("3,0,1,0,2"))).total, 5);
  assert.equal(last(trapOptimal(parseTrapInput("1,2,3,4"))).total, 0);
  assert.throws(() => parseTrapInput("1,2"), /3 to 14 bars/);
  assert.throws(() => parseTrapInput("1,2,99"), /0 to 9/);
});

test("arena intervals: brute and optimal agree; skip-sort bug breaks shuffled input", () => {
  const classic = parseIntervalsInput("1-3,2-6,8-10,15-18");
  assert.equal(last(intervalsOptimal(classic)).result, "Merged: [1,6] [8,10] [15,18]");
  assert.equal(last(intervalsBrute(classic)).result, last(intervalsOptimal(classic)).result);
  const shuffled = parseIntervalsInput("8-10,1-3,2-6,15-18");
  assert.equal(last(intervalsOptimal(shuffled)).result, "Merged: [1,6] [8,10] [15,18]");
  assert.notEqual(last(intervalsBroken(shuffled)).result, last(intervalsOptimal(shuffled)).result);
  assert.equal(
    last(intervalsOptimal(parseIntervalsInput("1-4,4-6,5-9,12-14"))).result,
    "Merged: [1,9] [12,14]",
  );
  assert.throws(() => parseIntervalsInput("5-2,1-3"), /start < end/);
  assert.throws(() => parseIntervalsInput("1-3"), /2 to 7 intervals/);
});

test("arena intervals: optimal comparisons are linear after sorting", () => {
  const list = parseIntervalsInput("15-18,1-3,2-6,8-10,20-25");
  const opt = intervalsOptimal(list);
  assert.equal(last(opt).ops, list.length - 1);
});

test("arena course: Kahn and brute DFS agree on every preset; broken Kahn lies", () => {
  for (const preset of COURSE_PRESETS) {
    const kahn = last(courseKahn(preset.input));
    const brute = last(courseBrute(preset.input));
    assert.equal(kahn.result, brute.result, preset.name);
    assert.equal(kahn.possible, brute.possible, preset.name);
  }
  const dag = COURSE_PRESETS[0].input;
  assert.equal(last(courseKahn(dag)).possible, true);
  assert.equal(last(courseKahn(dag, true)).possible, false, "broken Kahn must miss DAG decrement and falsely report a cycle");
  const cyclic = COURSE_PRESETS[1].input;
  assert.equal(last(courseKahn(cyclic)).possible, false);
});

test("arena: predict-mode quizzes are well-formed on decision steps", () => {
  const runs = [
    trapOptimal(parseTrapInput("0,1,0,2,1,0,1,3,2,1,2,1")),
    trapBrute(parseTrapInput("3,0,1,0,2")),
    intervalsOptimal(parseIntervalsInput("1-3,2-6,8-10,15-18")),
    courseKahn(COURSE_PRESETS[0].input),
  ];
  let quizzes = 0;
  for (const steps of runs)
    for (const step of steps) {
      if (!step.quiz) continue;
      quizzes++;
      assert.ok(step.quiz.question.length > 8);
      assert.ok(step.quiz.choices.length >= 3);
      assert.ok(step.quiz.answer >= 0 && step.quiz.answer < step.quiz.choices.length);
      assert.ok(step.quiz.choices[step.quiz.answer].length > 0);
      assert.equal(new Set(step.quiz.choices).size, step.quiz.choices.length, "duplicate choices");
      assert.ok(step.quiz.why.length > 8);
    }
  assert.ok(quizzes >= 15, `expected many decision-point quizzes, got ${quizzes}`);
});

test("arena: the lab is routed and linked from the pattern library", () => {
  const page = readFileSync(path.join(root, "src", "app", "page.tsx"), "utf8");
  assert.ok(page.includes('page === "arena"'), "page.tsx should route #arena");
  assert.ok(page.includes("./pattern-race-lab"), "page.tsx should load the arena lab");
  const library = readFileSync(path.join(root, "src", "app", "pattern-library.tsx"), "utf8");
  assert.ok(library.includes("#arena/"), "pattern pages should link into the arena");
  assert.ok(library.includes("Break"), "pattern pages should advertise break-&-fix");
  const lab = readFileSync(path.join(root, "src", "app", "pattern-race-lab.tsx"), "utf8");
  assert.ok(lab.includes("Predict the next step"), "predict toggle missing");
  assert.ok(lab.includes("Break the optimal solution"), "break toggle missing");
});
