"use client";
import { Workbench } from "./workbench";
import { useState } from "react";
import { languageNames, languageTopics } from "./language-content";

export default function LanguageLab({
  lang,
  save,
  initial,
}: {
  initial?: string;
  lang: number;
  save: (key: string, value: string) => void;
}) {
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      languageTopics.findIndex((x) => x.id === initial),
    ),
  );
  const [answer, setAnswer] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const topic = languageTopics[selected];
  const language = languageNames[lang] ?? languageNames[0];
  function chooseTopic(i: number) {
    const via = window.location.hash.split("/via/")[1];
    if (via) {
      const hash = "#languages/" + languageTopics[i].id + "/via/" + via;
      window.location.assign(new URL(hash, window.location.href));
      return;
    }
    setSelected(i);
    setAnswer(null);
    setRevealed(false);
  }
  return (
    <div className="workspace language-page">
      <div className="crumb">
        <a href="#learn/0">Programming foundations</a> / Language essentials
      </div>
      <div className="graph-intro">
        <div>
          <small>FOUNDATIONS / LANGUAGE ESSENTIALS</small>
          <h1>One idea, four languages.</h1>
          <p>
            Build the shared foundations first, then compare the syntax and
            trade-offs across languages.
          </p>
        </div>
        <div className="wrap">
          <a className="secondary" href="#language-focus">
            Language-specific topics →
          </a>
          <a className="secondary" href="#learn/0">
            All foundations →
          </a>
        </div>
      </div>
      <div className="language-picker" aria-label="Choose language">
        {languageNames.map((name, i) => (
          <button
            key={name}
            className={lang === i ? "primary" : "secondary"}
            aria-pressed={lang === i}
            onClick={() => save("lang", String(i))}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="language-layout">
        <div
          className="language-topics"
          role="navigation"
          aria-label="Foundation topics"
        >
          {languageTopics.map((item, i) => (
            <button
              key={item.id}
              className={selected === i ? "active" : ""}
              aria-current={selected === i ? "page" : undefined}
              onClick={() => chooseTopic(i)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {item.title}
            </button>
          ))}
        </div>
        <article className="language-article">
          <small>
            FOUNDATION {String(selected + 1).padStart(2, "0")} · {language}
          </small>
          <h2>{topic.title}</h2>
          <h3>The intuition</h3>
          <p>{topic.intuition}</p>
          <h3>Step through it</h3>
          <p>{topic.explanation}</p>
          <h3>Try to predict</h3>
          <p>
            What will this program print? Work it out before revealing the
            output. Switch languages to compare equivalent programs.
          </p>
          <Workbench
            key={lang + topic.id}
            lang={lang}
            example={topic.code[language]}
            expected={topic.output}
          />
          <button className="secondary" onClick={() => setRevealed(!revealed)}>
            {revealed ? "Hide output" : "Reveal output"}
          </button>
          {revealed && <pre className="language-output">{topic.output}</pre>}
          <p className="help">
            Edits here are temporary. JavaScript runs locally. Other languages
            require a configured remote sandbox.
          </p>
          <h3>Watch out for</h3>
          <p>{topic.mistake}</p>
          <h3>Check your understanding</h3>
          <p>{topic.question}</p>
          <div>
            {topic.choices.map((choice, i) => (
              <button
                key={choice}
                className={"choice " + (answer === i ? "chosen" : "")}
                onClick={() => {
                  setAnswer(i);
                  save(
                    "quiz-" + lang + "-s-" + topic.id,
                    i === topic.correct ? "yes" : "retry",
                  );
                }}
              >
                {choice}
              </button>
            ))}
          </div>
          {answer !== null && (
            <p role="status">
              {answer === topic.correct ? "Correct. " : "Not quite. "}
              {topic.feedback}
            </p>
          )}
          <h3>Put it into practice</h3>
          <p>
            Explore the same idea in a visual lesson and its editable practice
            function.
          </p>
          <div className="wrap">
            <a href={"#lesson/" + topic.related} className="primary">
              Open lesson →
            </a>
            <a href={"#solve/" + topic.related} className="secondary">
              Try practice
            </a>
            {selected + 1 < languageTopics.length && (
              <button
                className="secondary"
                onClick={() => chooseTopic(selected + 1)}
              >
                Next topic →
              </button>
            )}
          </div>
        </article>
        <aside className="language-note panel">
          <small>STUDY PROJECT</small>
          <p>
            Build a score tracker that accepts repeated names, stores their
            highest score and prints the leaders in order. Start with three
            records. Test a tie, an empty input and a repeated name.
          </p>
          <p>
            Run examples here, then use Practice for saved drafts and test
            cases.
          </p>
          <a className="link" href="#studio/memory">
            Explore memory and lifetime →
          </a>
        </aside>
      </div>
    </div>
  );
}
