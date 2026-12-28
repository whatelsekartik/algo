"use client";
import { useState } from "react";
import { examples } from "./pattern-examples";
import { patterns, patternChallenges } from "./pattern-content";
const arenaFor: Record<string, string> = {
  "two-pointers": "trap",
  intervals: "intervals",
  bfs: "course",
  dfs: "course",
};
export default function PatternLibrary({ initial }: { initial?: string }) {
  const [selected, setSelected] = useState(() =>
      patterns.some((p) => p.id === initial) ? initial! : patterns[0].id,
    ),
    [query, setQuery] = useState(""),
    [challenge, setChallenge] = useState(0),
    [guess, setGuess] = useState<string | null>(null);
  const current = patterns.find((p) => p.id === selected) ?? patterns[0];
  const filtered = patterns.filter((p) =>
    `${p.name} ${p.signal} ${p.mechanism}`
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  const [problem, sketch, variation, compare, route] = examples[current.id];
  const exercise = patternChallenges[challenge];
  return (
    <div className="workspace pattern-page">
      <div className="crumb">
        <a href="#learn/3">Problem patterns</a> / Library
      </div>
      <div className="graph-intro">
        <div>
          <small>PATTERN LIBRARY / RECOGNIZE THE STRUCTURE</small>
          <h1>What kind of problem is this?</h1>
          <p>
            Start with a signal, examine the reasoning, and check when the
            approach fails. A pattern is a tool—not a substitute for proving it
            fits.
          </p>
        </div>
        <a className="secondary" href="#practice/patterns">
          Pattern lab →
        </a>
      </div>
      <div className="pattern-layout">
        <div className="panel pattern-nav">
          <label htmlFor="pattern-search">Find a pattern</label>
          <input
            id="pattern-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search names or signals"
          />
          <div role="navigation" aria-label="Patterns">
            {filtered.map((p) => (
              <button
                key={p.id}
                className={p.id === selected ? "active" : ""}
                aria-current={p.id === selected ? "page" : undefined}
                onClick={() => setSelected(p.id)}
              >
                {p.name}
              </button>
            ))}
            {!filtered.length && (
              <p className="help">No matching patterns. Try a broader term.</p>
            )}
          </div>
        </div>
        <article className="pattern-reading">
          <small>
            STRATEGY / {patterns.findIndex((p) => p.id === current.id) + 1} OF{" "}
            {patterns.length}
          </small>
          <h2>{current.name}</h2>
          <h3>When to consider it</h3>
          <p>{current.signal}</p>
          <h3>How it works</h3>
          <p>{current.mechanism}</p>
          <h3>Cost model</h3>
          <p>{current.complexity}</p>
          <h3>When to be careful</h3>
          <p>{current.caution}</p>
          <div className="wrap">
            {current.related && (
              <a href={`#lesson/${current.related}`} className="primary">
                Explore related lesson →
              </a>
            )}
            {current.lab && (
              <a href={`#${current.lab}`} className="secondary">
                Open related visual lab
              </a>
            )}
            {arenaFor[current.id] && (
              <a href={`#arena/${arenaFor[current.id]}`} className="secondary">
                Pattern Arena: brute vs optimal, Predict &amp; Break-&amp;-Fix
              </a>
            )}
          </div>
          <h3>Apply the pattern</h3>
          <p>{problem}</p>
          <details key={current.id}>
            <summary>Implementation sketch</summary>
            <p>
              <code>{sketch}</code>
            </p>
            <p>Variation · {variation}</p>
          </details>
          <div className="wrap">
            <a href={"#" + route} className="link">
              Related practice →
            </a>
            <a className="link" href={"#patterns/" + compare}>
              Compare {patterns.find((p) => p.id === compare)?.name} →
            </a>
          </div>
        </article>
        <aside className="panel pattern-exercise">
          <small>
            RECOGNITION PRACTICE · {challenge + 1} / {patternChallenges.length}
          </small>
          <p>{exercise.prompt}</p>
          {exercise.choices.map((id) => {
            const option = patterns.find((p) => p.id === id)!;
            return (
              <button
                key={id}
                className={"choice " + (guess === id ? "chosen" : "")}
                onClick={() => setGuess(id)}
              >
                {option.name}
              </button>
            );
          })}
          {guess && (
            <>
              <p role="status">
                <strong>
                  {guess === exercise.correct
                    ? "Correct. "
                    : "Consider another approach. "}
                </strong>
                {exercise.explanation}
              </p>
              <button
                className="secondary"
                onClick={() => {
                  setSelected(exercise.correct);
                  setQuery("");
                }}
              >
                Explore this pattern
              </button>
              <button
                className="secondary"
                onClick={() => {
                  setChallenge((challenge + 1) % patternChallenges.length);
                  setGuess(null);
                }}
              >
                Next scenario →
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
