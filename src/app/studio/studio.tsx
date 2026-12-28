"use client";
import { useEffect, useState, useRef } from "react";
import type { Store } from "../editor";
import { execute } from "../runner";
import { CompareTools } from "./packs/resources";
import { validateReplay } from "./packs/validate";
import { Player } from "./player";
import { experiment, allExperiments as experiments } from "./registry";
import { parseInput, type GraphInput, type Experiment } from "./model";
import { GraphEditor } from "./network";
import type { Run } from "./sandbox";
import { Operations } from "./operations";
import Source from "./source";
import { Bookmark, Play, RotateCcw, Maximize, Minimize } from "lucide-react";
import { analyzeOverlap } from "./overlap";
import { drawExportCard, downloadCanvasPng, opsSeries } from "../export-card";
import { shareReplay } from "../replay-share";
const print = (x: unknown) => JSON.stringify(x) ?? "undefined";
type Replay = {
  run: Run;
  code: string;
  raw: string;
  reference: boolean;
  seq: number;
};
export default function Studio({
  id,
  challenge,
  ...store
}: { id: string; challenge: boolean } & Store) {
  const item = experiment(id) ?? experiments[0];
  return (
    <Workshop key={item.id} item={item} challenge={challenge} {...store} />
  );
}
function Workshop({
  item,
  data,
  save,
  challenge,
}: { item: Experiment; challenge: boolean } & Store) {
  const base = print(item.examples[0].input);
  const [raw, edit] = useState(base),
    [replay, set] = useState<Replay>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(true),
    [locked, lock] = useState(false),
    [pos, move] = useState(0);
  const [layout, arrange] = useState("circle"),
    [selected, pick] = useState(0),
    [wide, expand] = useState(false),
    [score, report] = useState(""),
    [shareNote, setShareNote] = useState("");
  const starter = challenge
    ? "function solve(input) {\n  // Return the requested value.\n}"
    : item.code;
  const key = (challenge ? "task-" : "draft-") + item.id,
    code = data[key] ?? starter,
    stored = data["input-" + item.id];
  const seq = useRef(0);
  let graph: GraphInput | undefined;
  if (item.mode === "graph")
    try {
      graph = parseInput(item, raw);
    } catch {}
  async function run(source: string, text: string, reference = false) {
    const i = ++seq.current;
    wait(true);
    fail("");
    set(undefined);
    lock(false);
    report("");
    move(0);
    try {
      const input = parseInput(item, text);
      const run = await execute(source, input, 0);
      if (item.view) validateReplay(run, source);
      if (seq.current === i) {
        set({ run, code: source, raw: text, reference, seq: i });
      }
    } catch (e) {
      if (seq.current === i) fail(String(e));
    } finally {
      if (seq.current === i) wait(false);
    }
  }
  useEffect(() => {
    const sequence = seq;
    const timer = setTimeout(() => void run(item.code, base, true), 0);
    return () => {
      clearTimeout(timer);
      sequence.current++;
    };
    // Only the repository example auto-runs on mount. Never execute a saved draft implicitly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function change(value: unknown) {
    const text = print(value);
    try {
      parseInput(item, text);
    } catch (e) {
      fail(String(e));
      return;
    }
    edit(text);
    void run(
      challenge ? item.code : code,
      text,
      challenge || code === item.code,
    );
  }
  async function check() {
    const ticket = ++seq.current;
    wait(true);
    fail("");
    report("");
    try {
      for (const [i, { input, expected }] of item.examples.entries()) {
        const r = await execute(code, input, 0);
        if (item.view) validateReplay(r, code);
        if (ticket !== seq.current) return;
        if (print(r.result) !== print(expected)) {
          report(
            "Case " +
              (i + 1) +
              " · " +
              print(input) +
              "\nExpected " +
              print(expected) +
              "\nReceived " +
              print(r.result) +
              "\n" +
              item.pitfall,
          );
          save("retry-" + item.id, "yes");
          return;
        }
      }
      save((challenge ? "cleared-" : "passed-") + item.id, "yes");
      save("retry-" + item.id, "");
      report("Passed all " + item.examples.length + " published examples.");
    } catch (e) {
      fail(String(e));
    } finally {
      wait(false);
    }
  }
  const line =
    replay?.code === code && replay.raw === raw
      ? replay.run.events[pos]?.source
      : 0;
  return (
    <div className="workspace studio">
      <div className="wrap crumb">
        {item.view ? (
          <a href="#practice/patterns">Pattern lab</a>
        ) : (
          <a href="#algorithms">Visual Lab</a>
        )}{" "}
        / {item.category}
        <span className="grow" />
        <select
          aria-label="Switch experiment"
          value={item.id}
          onChange={(e) =>
            (window.location.hash =
              (challenge ? "challenge/" : "studio/") + e.target.value)
          }
        >
          {[...new Set(experiments.map((x) => x.category))].map((c) => (
            <optgroup label={c} key={c}>
              {experiments
                .filter((x) => x.category === c)
                .map((x) => (
                  <option value={x.id} key={x.id}>
                    {x.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>
      <div className="wrap">
        <h1>{item.name}</h1>
        <button
          aria-pressed={!!data["pin-" + item.id]}
          title="Bookmark experiment"
          onClick={() =>
            save("pin-" + item.id, data["pin-" + item.id] ? "" : "yes")
          }
        >
          <span
            key={data["pin-" + item.id] ? "on" : "off"}
            className="bookmark-pop"
          >
            <Bookmark fill={data["pin-" + item.id] ? "var(--blue)" : "none"} />
          </span>
        </button>
        <span className="grow" />
        <a
          className="secondary"
          href={(challenge ? "#studio/" : "#challenge/") + item.id}
        >
          {challenge ? "Open lab" : "Coding challenge"}
        </a>
        <button className="secondary" onClick={() => expand(!wide)}>
          {wide ? <Minimize /> : <Maximize />}
          {wide ? "Show code" : "Focus"}
        </button>
      </div>
      <p>{item.description}</p>
      {challenge && (
        <article className="challengeBrief">
          <p>
            Implement <code>solve(input)</code>. {item.format} Match the
            reference output including ordering and tie breaks. The reference
            playback is available below.
          </p>
          <pre>
            {print(item.examples[0].input)} → {print(item.examples[0].expected)}
          </pre>
          <details>
            <summary>Hint</summary>
            <p>{item.mechanics}</p>
          </details>
          <details>
            <summary>Show reference code</summary>
            <pre>{item.code}</pre>
          </details>
        </article>
      )}
      <div className={wide ? "" : "split labSplit"}>
        <section className="panel">
          <div className="wrap toolbar">
            <strong>
              {busy
                ? "Working…"
                : !replay
                  ? "Input"
                  : replay.reference
                    ? "Reference run"
                    : "Your run"}
            </strong>
            {replay &&
              ((!challenge && replay.code !== code) ||
                raw !== replay.raw ||
                (challenge && !replay.reference && code !== replay.code)) && (
                <small>Earlier run · rerun to update</small>
              )}
            <span className="grow" />
            {graph && (
              <select
                aria-label="Layout"
                value={layout}
                onChange={(e) => arrange(e.target.value)}
              >
                <option value="circle">Circle</option>
                <option value="grid">Grid</option>
              </select>
            )}
            <button
              className="link"
              disabled={busy}
              onClick={() =>
                change(
                  item.examples[
                    (item.examples.findIndex((e) => print(e.input) === raw) +
                      1) %
                      item.examples.length
                  ].input,
                )
              }
            >
              Next input
            </button>
            <button
              title="Reset example"
              disabled={busy}
              onClick={() => {
                edit(base);
                void run(item.code, base, true);
              }}
            >
              <RotateCcw />
            </button>
          </div>
          {error && (
            <p role="alert" className="error inset">
              {error}
            </p>
          )}
          {replay && (
            <>
              <Player
                key={replay.seq + "-" + locked}
                view={item.view}
                locked={locked}
                run={replay.run}
                mode={item.mode}
                layout={layout}
                pick={graph && replay.raw === raw ? pick : undefined}
                pos={pos}
                move={move}
                lines={replay.code === item.code ? item.pseudocode : []}
                onPredict={(hit) =>
                  save("prediction-" + item.id, hit ? "hit" : "miss")
                }
              />
              <details className="replayOptions" open={locked || undefined}><summary>Prediction, export and sharing</summary>
              {replay.run.events.length > 1 && (
                <div className="wrap inset">
                  <button
                    className="secondary"
                    aria-pressed={locked}
                    onClick={() => {
                      lock(!locked);
                      move(0);
                    }}
                  >
                    {locked ? "Exit prediction mode" : "Prediction mode"}
                  </button>
                  {!locked && (
                    <button
                      className="secondary"
                      onClick={() => {
                        const file = new Blob(
                          [
                            JSON.stringify({
                              version: 1,
                              id: item.id,
                              input: JSON.parse(replay.raw),
                              source: replay.code,
                              reference: replay.reference,
                              ...replay.run,
                            }),
                          ],
                          { type: "application/json" },
                        );
                        const anchor = document.createElement("a");
                        anchor.href = URL.createObjectURL(file);
                        anchor.download = item.id + "-replay.json";
                        anchor.click();
                        setTimeout(
                          () => URL.revokeObjectURL(anchor.href),
                          1000,
                        );
                      }}
                    >
                      Export replay
                    </button>
                  )}
                  {locked && (
                    <small>
                      Choose the next operation to advance. You can still
                      rewind.
                    </small>
                  )}
                </div>
              )}
              <div className="wrap">
                <button
                  className="secondary"
                  onClick={() => {
                    const events = replay.run.events;
                    const ovl = analyzeOverlap(events);
                    const cumulative = new Array(events.length).fill(0);
                    let run = 0;
                    const occByStep = new Map<number, number>();
                    ovl.occurrences.forEach((o) =>
                      occByStep.set(o.step, (occByStep.get(o.step) ?? 0) + 1),
                    );
                    events.forEach((_, i) => {
                      run += occByStep.get(i) ?? 0;
                      cumulative[i] = run;
                    });
                    downloadCanvasPng(
                      drawExportCard({
                        title: item.name,
                        subtitle: item.category + " · " + item.mode,
                        left: {
                          label: "TRACE EVENTS",
                          metric: events.length + " steps",
                          series: opsSeries(events.map((_, i) => i + 1)),
                        },
                        right: {
                          label: "SUBPROBLEM CALLS",
                          metric: ovl.counts.callsSaved + " saved",
                          series: opsSeries(cumulative),
                        },
                        footer: [
                          "total " +
                            ovl.counts.total +
                            " · recomputed " +
                            ovl.counts.recomputed +
                            " · cache hits " +
                            ovl.counts.cacheHits +
                            " · " +
                            item.complexity.time,
                          "result " + print(replay.run.result).slice(0, 80),
                        ],
                      }),
                      "studio-" + item.id + ".png",
                    );
                  }}
                >
                  Export card PNG
                </button>
                <button
                  className="secondary"
                  onClick={async () => {
                    setShareNote("Copying link…");
                    const ovl = analyzeOverlap(replay.run.events);
                    const outcome = await shareReplay({
                      kind: "studio",
                      targetId: item.id,
                      title: item.name + " replay",
                      codeSnapshot: replay.code,
                      inputJson: replay.raw,
                      statsJson: JSON.stringify({
                        events: replay.run.events.length,
                        overlap: ovl.counts,
                      }),
                    });
                    try {
                      await navigator.clipboard.writeText(outcome.url);
                      setShareNote("Replay link copied: " + outcome.url);
                    } catch {
                      setShareNote("Replay link: " + outcome.url);
                    }
                  }}
                >
                  Share replay
                </button>
                {shareNote && (
                  <small role="status">
                    <code>{shareNote}</code>
                  </small>
                )}
              </div>
              </details>
              {data["prediction-" + item.id] === "miss" && (
                <p className="help" role="status">
                  Your last prediction on this lab missed — it is saved to
                  your history so the pattern comes back in revision. Step
                  through Prediction mode again and call the next operation
                  before revealing it.
                </p>
              )}
              {(!locked || pos >= replay.run.events.length - 1) && (
                <pre className="output">
                  {replay.run.log}Returned　{print(replay.run.result)}
                </pre>
              )}
            </>
          )}
          {!challenge && (
            <fieldset disabled={busy}>
              <Operations id={item.id} raw={raw} change={change} />
            </fieldset>
          )}
          {graph && (
            <fieldset disabled={busy}>
              <GraphEditor
                g={graph}
                change={change}
                selected={selected}
                setSelected={pick}
              />
            </fieldset>
          )}
          <details className="inset" open={item.mode !== "graph"}>
            <summary>Input & examples</summary>
            <p className="help">{item.format}</p>
            <textarea
              aria-label="JSON input"
              maxLength={4096}
              value={raw}
              onChange={(e) => edit(e.target.value)}
            />
            <div className="wrap">
              <button
                className="primary"
                disabled={busy}
                onClick={() => run(code, raw)}
              >
                Run input
              </button>
              <button
                className="secondary"
                onClick={() => {
                  try {
                    parseInput(item, raw);
                    save("input-" + item.id, raw);
                    fail("");
                  } catch (e) {
                    fail(String(e));
                  }
                }}
              >
                {stored === raw ? "Saved ✓" : "Save input"}
              </button>
              {stored && (
                <button
                  disabled={busy}
                  onClick={() => {
                    edit(stored);
                    void run(code, stored);
                  }}
                >
                  Load saved
                </button>
              )}
            </div>
          </details>
        </section>
        {!wide && (
          <section
            className="panel editor"
            onKeyDown={(e) => {
              if (!busy && (e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                void run(code, raw);
              }
            }}
          >
            <header className="wrap toolbar">
              <strong>JavaScript</strong>
              <small>QuickJS · local</small>
              <span className="grow" />
              <button
                title="Restore source"
                disabled={busy}
                onClick={() => save(key, starter)}
              >
                <RotateCcw />
              </button>
              <button
                className="primary"
                disabled={busy}
                onClick={() => run(code, raw)}
              >
                <Play /> Run code
              </button>
            </header>
            <Source
              value={code}
              line={line}
              onChange={(s) => save(key, s)}
              light={data.theme === "light"}
              disabled={busy}
              height={480}
            />
            <div className="inset">
              <p>
                Call <code>trace(type, message, patch, step)</code> to record
                state. Only recorded operations appear. The highlighted line is
                the hook call.
              </p>
              <button className="secondary" disabled={busy} onClick={check}>
                Check {item.examples.length} cases
              </button>
              {score && <pre role="status">{score}</pre>}
            </div>
          </section>
        )}
      </div>
      <div className="split lessonBottom">
        <article>
          <small>TRY IT</small>
          <h2>{item.task}</h2>
          <p>{item.pitfall}</p>
          <label>
            Lab notes
            <textarea
              maxLength={40000}
              placeholder="What changed when you ran it?"
              value={data["journal-" + item.id] || ""}
              onChange={(e) => save("journal-" + item.id, e.target.value)}
            />
          </label>
          <details>
            <summary>Worked examples</summary>
            {item.examples.map(({ input, expected }, i) => (
              <pre key={i}>
                {print(input)} → {print(expected)}
              </pre>
            ))}
          </details>
        </article>
        <article>
          <h2>Why it works</h2>
          <p>{item.mechanics}</p>
          <code>
            Reference · {item.complexity.time} time · {item.complexity.space}{" "}
            space
          </code>
          <p>Excludes instrumentation and replay storage.</p>
          {item.view && <CompareTools item={item} />}
          <div className="wrap">
            {[...item.prerequisites, ...item.related].map((link) => (
              <a className="link" key={link} href={link}>
                {experiment(link.split("/")[1])?.name ??
                  link.slice(1).replace("/", " · ")}{" "}
                →
              </a>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
