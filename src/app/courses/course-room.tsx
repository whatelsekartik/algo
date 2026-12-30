"use client";
import { useState } from "react";
import { Check, ChevronRight, ChevronLeft, GraduationCap } from "lucide-react";
import { courses, type Course } from "./catalog.ts";
import {
  activityLink,
  checkKey,
  courseContext,
  currentCourse,
  format,
  passed,
  pathTo,
  progress,
} from "./progress.ts";
import { Diagram } from "./diagram";

type Work = Record<string, string>;
type Props = { data: Work; save: (item: string, value: string) => void };
const number = (index: number) => String(index + 1).padStart(2, "0");

function Checkpoint({ course, data, save }: Props & { course: Course }) {
  const ex = course.example;
  const [choice, pick] = useState<number>();
  const { predicted } = progress(course, data);
  const selected = choice ?? (predicted ? ex.correct : undefined);
  const right = selected === ex.correct;
  return (
    <section className="cr-example" aria-label="Worked example">
      <div className="cr-board">
        <Diagram course={course} />
      </div>
      <div>
        <small>Worked example</small>
        <h2>{ex.title}</h2>
        <p>{ex.explanation}</p>
        <fieldset>
          <legend>{ex.question}</legend>
          <div className="cr-options">
            {ex.options.map((a, i) => (
              <button
                key={a}
                aria-pressed={selected === i}
                className={selected === i ? (right ? "correct" : "retry") : ""}
                onClick={() => {
                  pick(i);
                  if (i === ex.correct && !predicted)
                    save(checkKey(course), String(i));
                }}
              >
                {a}
                {selected === i && right && <Check size={15} />}
              </button>
            ))}
          </div>
        </fieldset>
        <div role="status">
          {selected !== undefined && (
            <p className={right ? "correct" : "retry"}>
              {right ? "Correct. " + ex.solution : "Try again. " + ex.hint}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function CourseReturn({ route, data }: { route: string; data: Work }) {
  const ctx = courseContext(route);
  if (!ctx) return null;
  const { course, step } = ctx;
  const done = passed(step, data);
  const { next, complete } = progress(course, data);
  return (
    <div className="cr-return">
      <a href={pathTo(course)}>
        <ChevronLeft size={16} />
        {course.title}
      </a>
      <span role="status">
        {done
          ? complete
            ? "Course complete"
            : "Activity passed"
          : format[step.route.split("/")[0]][1]}
      </span>
      {done && (
        <a href={next ? activityLink(course, next) : pathTo(course)}>
          {next
            ? "Next · " + next.title
            : complete
              ? "Review course"
              : "Finish checkpoint"}
          <ChevronRight size={16} />
        </a>
      )}
    </div>
  );
}

export default function CourseRoom({
  slug,
  data,
  save,
}: Props & { slug?: string }) {
  // A last correct prediction must leave its explanation on screen.
  const [answered, setAnswered] = useState<Course>();
  const c =
    courses.find((x) => x.id === slug) ?? answered ?? currentCourse(data);
  const index = courses.indexOf(c);
  const { next, done, total, complete } = progress(c, data);
  const nextCourse =
    courses.slice(index + 1).find((x) => !progress(x, data).complete) ??
    courses.find((x) => !progress(x, data).complete);
  const finished = courses.filter((x) => progress(x, data).complete).length;
  return (
    <div className="cr">
      <header className="cr-header">
        <div>
          <h1>Courses</h1>
          <p>From your first program to competitive programming.</p>
        </div>
        <span>
          <GraduationCap size={20} /> {finished} of {courses.length} complete
        </span>
      </header>
      <div className="cr-layout">
        <aside className="cr-rail" aria-label="Course sequence">
          {courses.map((course, i) => {
            const status = progress(course, data);
            return (
              <div key={course.id}>
                {course.level !== courses[i - 1]?.level && (
                  <small>{course.level}</small>
                )}
                <a
                  href={pathTo(course)}
                  aria-current={c === course ? "page" : undefined}
                >
                  <span className="cr-number">
                    {status.complete ? (
                      <Check size={18} aria-label="Complete" />
                    ) : (
                      number(i)
                    )}
                  </span>
                  <span>
                    <b>{course.title}</b>
                    <span>{course.subject}</span>
                  </span>
                  {status.done > 0 && !status.complete && (
                    <span className="cr-tally">
                      {status.done}/{status.total}
                    </span>
                  )}
                </a>
              </div>
            );
          })}
        </aside>
        <div className="cr-mobile">
          <label>
            Choose a course
            <select
              value={c.id}
              onChange={(e) => {
                window.location.hash = "courses/" + e.target.value;
              }}
            >
              {courses.map((course, i) => (
                <option key={course.id} value={course.id}>
                  {number(i)} · {course.title} · {course.level}
                  {progress(course, data).complete ? " ✓" : ""}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="cr-detail" key={c.id}>
          <div className="cr-kicker">
            <small>
              Course {number(index)} / {c.level}
            </small>
            <span>
              {done} of {total} passed
            </span>
          </div>
          <progress value={done} max={total} aria-label="Course progress" />
          <h2 className="cr-title">{c.title}</h2>
          <h3>{c.subject}</h3>
          <p className="cr-intro">{c.outcome}</p>
          <div className="cr-launch">
            {next ? (
              <a className="primary" href={activityLink(c, next)}>
                {done ? "Continue" : "Start"} · {next.title}
                <ChevronRight size={16} />
              </a>
            ) : !complete ? (
              <span>Pass the prediction below to finish.</span>
            ) : nextCourse ? (
              <a className="primary" href={pathTo(nextCourse)}>
                Next course · {nextCourse.title}
                <ChevronRight size={16} />
              </a>
            ) : (
              <a className="primary" href="#contest">
                Explore the contest ladder
              </a>
            )}
            {index > 0 ? (
              <a className="cr-prior" href={pathTo(courses[index - 1])}>
                Builds on {courses[index - 1].title}
              </a>
            ) : (
              <span>No experience needed</span>
            )}
          </div>
          {complete && (
            <p role="status" className="correct">
              Course complete. You can revisit any activity.
            </p>
          )}
          <div className="ag-short">
            <a
              href={
                "#hundred/topic/" + [0, 3, 2, 1, 5, 4, 6, 7, 9, 8, 9, 8][index]
              }
            >
              Top 100 practice ↗
            </a>
            <a href="#cheatsheets">Cheat sheets ↗</a>
          </div>
          <Checkpoint
            course={c}
            data={data}
            save={(key, value) => {
              setAnswered(c);
              save(key, value);
            }}
          />
          <h2>Course outline</h2>
          <p className="cr-note">
            Pass the prediction and each activity in any order.{" "}
            {index < 4
              ? "Use JavaScript for local coding practice."
              : "Labs and coding challenges run in JavaScript."}
          </p>
          <ol>
            {c.steps.map((step, i) => {
              const [kind] = format[step.route.split("/")[0]];
              const done = passed(step, data);
              return (
                <li key={step.route}>
                  <a href={activityLink(c, step)}>
                    <span className={"cr-number" + (done ? " correct" : "")}>
                      {done ? (
                        <Check size={18} aria-label="Passed" />
                      ) : (
                        number(i)
                      )}
                    </span>
                    <span>
                      <b>{step.title}</b>
                      <span>{step.goal}</span>
                    </span>
                    <small>{kind}</small>
                    <ChevronRight size={17} />
                  </a>
                </li>
              );
            })}
          </ol>
          <div className="cr-links">
            <a href="#learn">Browse individual lessons</a>
            <a href="#algorithms">Visual Lab</a>
            <a href="#practice">Practice</a>
            <a href="#contest">Contest ladder</a>
          </div>
        </div>
      </div>
    </div>
  );
}
