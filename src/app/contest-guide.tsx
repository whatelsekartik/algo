"use client";
import { MotionConfig } from "motion/react";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import { Ladder } from "./progression";
import { useState } from "react";
import { contestModules } from "./contest-content";
export default function ContestGuide() {
  const [selected, setSelected] = useState(0),
    [answer, setAnswer] = useState<number | null>(null);
  const item = contestModules[selected];
  return (
    <div className="workspace language-page">
      <div className="crumb">
        <a href="#path/3">Competitive programming</a> / Guided examples
      </div>
      <div className="graph-intro">
        <div>
          <small>COMPETITIVE PROGRAMMING / CONTEST LADDER</small>
          <MotionConfig reducedMotion="user"><h1>From statement to <PointerHighlight containerClassName="inline-block align-baseline"><span>strategy.</span></PointerHighlight></h1></MotionConfig>
          <p>
            Choose a level and work through its example, labs and coding
            checkpoint.
          </p>
        </div>
        <a className="secondary" href="#practice">
          Practice library →
        </a>
      </div>
      <Ladder />
      <h2>Foundational drills</h2>
      <div className="language-layout">
        <div
          className="language-topics"
          role="navigation"
          aria-label="Contest examples"
        >
          {contestModules.map((m, i) => (
            <button
              key={m.id}
              className={selected === i ? "active" : ""}
              aria-current={selected === i ? "page" : undefined}
              onClick={() => {
                setSelected(i);
                setAnswer(null);
              }}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {m.name}
            </button>
          ))}
        </div>
        <article className="language-article">
          <small>{item.level.toUpperCase()}</small>
          <h2>{item.name}</h2>
          <p>{item.skill}</p>
          <h3>The challenge</h3>
          <p>{item.prompt}</p>
          <h3>Work it through</h3>
          <p>{item.walkthrough}</p>
          <h3>Why it works</h3>
          <p>{item.reasoning}</p>
          <h3>Complexity</h3>
          <p>{item.complexity}</p>
          <h3>Watch the boundary</h3>
          <p>{item.edge}</p>
          <h3>Check your reasoning</h3>
          <p>{item.question}</p>
          {item.choices.map((c, i) => (
            <button
              key={c}
              className={"choice " + (answer === i ? "chosen" : "")}
              onClick={() => setAnswer(i)}
            >
              {c}
            </button>
          ))}
          {answer !== null && (
            <p role="status">
              {answer === item.answer ? "Correct. " : "Not quite. "}
              {item.feedback}
            </p>
          )}
          <div className="wrap">
            <a className="primary" href={`#solve/${item.lesson}`}>
              Practice the related function →
            </a>
            <a className="secondary" href={`#lab/${item.lab}`}>
              Trace the reference
            </a>
            <a className="secondary" href={`#lesson/${item.lesson}`}>
              Read the lesson
            </a>
          </div>
        </article>
        <aside className="panel language-note">
          <small>ABOUT THIS GUIDE</small>
          <p>
            Four original Bronze/Silver-style starter examples. These are not an
            official contest syllabus or a complete Bronze–Platinum track.
          </p>
          <p>
            Related practice exercises use the app’s existing function interface
            and are not identical to the worked examples.
          </p>
        </aside>
      </div>
    </div>
  );
}
