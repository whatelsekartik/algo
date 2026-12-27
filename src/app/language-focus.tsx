"use client";
import { Workbench } from "./workbench";
import { useState } from "react";
import { languageNames } from "./language-content";
import { focusLessons } from "./language-focus-content";
export default function LanguageFocus({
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
        focusLessons[languageNames[lang]].findIndex((x) => x.id === initial),
      ),
    ),
    [answer, setAnswer] = useState<number | null>(null),
    [revealed, setRevealed] = useState(false);
  const language = languageNames[lang] ?? languageNames[0],
    lessons = focusLessons[language],
    topic = lessons[selected] ?? lessons[0];
  function choose(i: number) {
    setSelected(i);
    setAnswer(null);
    setRevealed(false);
  }
  function chooseLanguage(i: number) {
    save("lang", String(i));
    choose(0);
  }
  return (
    <div className="workspace language-page">
      <div className="crumb">
        <a href="#languages">Language essentials</a> / Language-specific
        features
      </div>
      <div className="graph-intro">
        <div>
          <small>FOUNDATIONS / LANGUAGE-SPECIFIC FEATURES</small>
          <h1>Go deeper in your language.</h1>
          <p>
            Explore selected language-specific features with examples and
            checks, then connect them to the existing DSA lessons.
          </p>
        </div>
        <a className="secondary" href="#languages">
          Shared foundations →
        </a>
      </div>
      <div className="language-picker" aria-label="Choose language">
        {languageNames.map((name, i) => (
          <button
            key={name}
            className={lang === i ? "primary" : "secondary"}
            aria-pressed={lang === i}
            onClick={() => chooseLanguage(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="language-layout">
        <div
          className="language-topics"
          role="navigation"
          aria-label={`${language} topics`}
        >
          {lessons.map((item, i) => (
            <button
              key={item.id}
              className={selected === i ? "active" : ""}
              aria-current={selected === i ? "page" : undefined}
              onClick={() => choose(i)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {item.title}
            </button>
          ))}
        </div>
        <article className="language-article">
          <small>
            {language.toUpperCase()} / TOPIC{" "}
            {String(selected + 1).padStart(2, "0")}
          </small>
          <h2>{topic.title}</h2>
          <h3>The idea</h3>
          <p>{topic.explanation}</p>
          <h3>Predict the output</h3>
          {topic.id === "async" ? (
            <>
              <pre className="language-code">{topic.code}</pre>
              <p>
                Read-only example. Promise callbacks need an event loop outside
                this synchronous runner.
              </p>
            </>
          ) : (
            <Workbench
              key={lang + topic.id}
              lang={lang}
              example={topic.code}
              expected={topic.output}
            />
          )}
          <button className="secondary" onClick={() => setRevealed(!revealed)}>
            {revealed ? "Hide output" : "Reveal output"}
          </button>
          {revealed && <pre className="language-output">{topic.output}</pre>}
          <h3>Watch out for</h3>
          <p>{topic.warning}</p>
          <h3>Check your understanding</h3>
          <p>{topic.question}</p>
          {topic.answers.map((choice, i) => (
            <button
              key={choice}
              className={"choice " + (answer === i ? "chosen" : "")}
              onClick={() => {
                setAnswer(i);
                save(
                  "quiz-" + lang + "-f-" + topic.id,
                  i === topic.correct ? "yes" : "retry",
                );
              }}
            >
              {choice}
            </button>
          ))}
          {answer !== null && (
            <p role="status">
              {answer === topic.correct ? "Correct. " : "Not quite. "}
              {topic.feedback}
            </p>
          )}
          <div className="wrap">
            <a className="primary" href={`#lesson/${topic.related}`}>
              Explore related lesson →
            </a>
            {selected + 1 < lessons.length && (
              <button
                className="secondary"
                onClick={() => choose(selected + 1)}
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
