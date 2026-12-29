import { courses, type Activity, type Course } from "./catalog.ts";
type Work = Record<string, string>;

export const checkKey = (c: Course) => "coursecheck-" + c.id;
export function validCheck(item: string, value: string) {
  return courses.some(
    (c) => checkKey(c) === item && value === String(c.example.correct),
  );
}
export function passed(step: Activity, work: Work) {
  const [kind, id] = step.route.split("/");
  switch (kind) {
    case "languages":
      return [0, 1, 2, 3].some((n) => work[`quiz-${n}-s-${id}`] === "yes");
    case "lesson":
      return work["done-" + id] === "yes";
    case "studio":
      return work["passed-" + id] === "yes";
    case "solve":
      return work["solved-" + id] === "yes";
    case "challenge":
      return work["cleared-" + id] === "yes";
    default:
      return false;
  }
}
export function progress(c: Course, work: Work) {
  const predicted = work[checkKey(c)] === String(c.example.correct);
  const done =
    c.steps.filter((s) => passed(s, work)).length + Number(predicted);
  const total = c.steps.length + 1;
  const next = c.steps.find((s) => !passed(s, work));
  return { done, total, predicted, next, complete: done === total };
}
export function currentCourse(work: Work) {
  return (
    courses.find((c) => !progress(c, work).complete) ??
    courses[courses.length - 1]
  );
}
export const pathTo = (c: Course) => "#courses/" + c.id;
export const activityLink = (c: Course, step: Activity) =>
  "#" + step.route + "/via/" + c.id;
export function courseContext(route: string) {
  const [page, slug, via, id, extra] = route.split("/");
  if (via !== "via" || extra !== undefined) return;
  const course = courses.find((c) => c.id === id);
  const step = course?.steps.find((s) => s.route === page + "/" + slug);
  if (course && step) return { course, step };
}
export const format: Record<string, [string, string]> = {
  languages: ["Workshop", "Pass the topic quiz in any of the four languages."],
  lesson: ["Lesson", "Answer the concept check below the visualization."],
  studio: [
    "Visual lab",
    "Change an input and inspect the trace. Use Check cases in the editor to pass.",
  ],
  solve: ["Practice", "Write solve(a, t) and use Evaluate to pass every test."],
  challenge: [
    "Challenge",
    "Write solve(input) in JavaScript and pass all published cases with Check.",
  ],
};
