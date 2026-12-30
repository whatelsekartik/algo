import {
  ArrowRight,
  Braces,
  Check,
  ChevronRight,
  Network,
  Trophy,
} from "lucide-react";
import { courses, type Course } from "./catalog";
import { pathTo, progress } from "./progress";
import { Diagram } from "./diagram";

const levels = [
  { name: "Beginner", Icon: Braces },
  { name: "Intermediate", Icon: Network },
  { name: "Advanced", Icon: Trophy },
] as const;

export function HomeCourses({
  data,
  resume,
}: {
  data: Record<string, string>;
  resume: Course;
}) {
  function entry(c: Course) {
    const { done, total, complete } = progress(c, data);
    const current = resume === c && !complete;
    return (
      <li key={c.id}>
        <a href={pathTo(c)} className={current ? "hc-current" : undefined}>
          <span className="hc-order">
            {complete ? (
              <Check size={17} aria-label="Completed" />
            ) : (
              String(courses.indexOf(c) + 1).padStart(2, "0")
            )}
          </span>
          <span className="hc-diagram" aria-hidden="true">
            <Diagram course={c} />
          </span>
          <span className="hc-name">
            <b>{c.title}</b>
            <span>{c.subject}</span>
            {done > 0 && (
              <span
                className="hc-bar"
                role="img"
                aria-label={`${done} of ${total} checks passed`}
              >
                <i style={{ width: `${Math.round((done / total) * 100)}%` }} />
              </span>
            )}
          </span>
          {done > 0 && !complete ? (
            <span
              className="hc-count"
              aria-label={done + " of " + total + " passed"}
            >
              {done}/{total}
            </span>
          ) : (
            current && <span className="hc-count">Start here</span>
          )}
          <ChevronRight size={16} />
        </a>
      </li>
    );
  }
  return (
    <section aria-labelledby="home-course-title" className="home-courses">
      <div className="sectionHead row">
        <h2 id="home-course-title">Courses</h2>
        <a href="#courses">
          All {courses.length} courses <ArrowRight />
        </a>
      </div>
      <div className="hc-levels">
        {levels.map(({ name, Icon }) => (
          <section key={name}>
            <h3>
              <Icon size={20} />
              {name}
            </h3>
            <ol>{courses.filter((c) => c.level === name).map(entry)}</ol>
          </section>
        ))}
      </div>
    </section>
  );
}
