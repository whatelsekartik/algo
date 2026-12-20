"use client";
import { useEffect, useState, useMemo } from "react";
import {
  ChartNoAxesColumn,
  ChevronDown,
  Shuffle,
  Maximize,
  Pause,
  Play,
  StepBack,
  StepForward,
  RotateCcw,
  Minimize,
  Settings2,
} from "lucide-react";
import { labs, sample, get } from "./course";
import { trace, pseudo, Frame } from "./engine";
export type Input = [number[], number];
export function Chart({
  f,
  bars = false,
  mini = false,
  inspect,
}: {
  f: Frame;
  inspect?: (index: number) => void;
  bars?: boolean;
  mini?: boolean;
}) {
  const min = Math.min(0, ...f.a),
    scale = Math.max(...f.a, 1) - min;
  return (
    <div
      className={"chart " + (bars ? "bars" : "cells") + (mini ? " mini" : "")}
    >
      {f.a.length === 0
        ? "Empty sequence"
        : f.a.map((v, i) => (
            <div
              key={i}
              className={
                "col " +
                (f.active.includes(i)
                  ? "active"
                  : f.fixed.includes(i)
                    ? bars
                      ? "settled"
                      : "removed"
                    : "")
              }
              title={`Index ${i}: ${v}`}
            >
              <div
                className="block"
                style={
                  bars ? { height: `${9 + (86 * (v - min)) / scale}%` } : {}
                }
              >
                <b>{v}</b>
              </div>
              <small>{i}</small>
              {!bars && (
                <span className="pointer">
                  {Array.from(f.vars.matchAll(/(left|mid|right) = (\d+)/g))
                    .filter((m) => +m[2] === i)
                    .map((m) => m[1][0].toUpperCase())
                    .join("·")}
                </span>
              )}
              {inspect && (
                <button
                  className="inspect"
                  aria-label={"Inspect F(" + i + ")"}
                  onClick={() => inspect(i)}
                />
              )}
            </div>
          ))}
    </div>
  );
}
function ContainerView({ frame, kind }: { frame: Frame; kind: "stack" | "queue" }) {
  const entries = frame.a.map((value, index) => ({ value, index }));
  if (kind === "stack") entries.reverse();
  return <div className={"container-view " + kind}>
    <div className="container-label">{kind === "stack" ? "TOP ↓" : "FRONT →"}</div>
    <div className="container-items" aria-label={kind === "stack" ? "Stack from top to bottom" : "Queue from front to rear"}>
      {entries.length ? entries.map(({ value, index }) => <div key={index} className={"container-item " + (frame.active.includes(index) ? "active" : "")}><span>{value}</span><small>index {index}</small></div>) : <p className="help">Empty {kind}</p>}
    </div>
    <div className="container-label">{kind === "stack" ? "BOTTOM" : "← REAR"}</div>
  </div>;
}

function SortComparison({ input }: { input: number[] }) {
  const traces = useMemo(() => [trace("bubble", input, 0), trace("selection", input, 0)], [input]);
  const [step, setStep] = useState(0);
  const last = Math.max(...traces.map(t => t.length)) - 1;
  return <section className="sort-comparison inset">
    <small>REFERENCE TRACE COMPARISON</small>
    <h3>One input, two strategies</h3>
    <p className="help">Each tick advances one recorded event in each algorithm. Events differ in cost and meaning; this is not a runtime benchmark. The shorter trace stays on its final state.</p>
    <div className="sort-compare-grid">{traces.map((frames, i) => {
      const pos = Math.min(step, frames.length - 1), frame = frames[pos];
      return <div className="sort-compare-side" key={i}>
        <strong>{i === 0 ? "Bubble sort" : "Selection sort"}</strong>
        <Chart f={frame} bars />
        <p>{frame.message}</p><code>{frame.checks} comparisons · {frame.swaps} swaps</code>
        <p className="help">Event {pos + 1} / {frames.length}{pos === frames.length - 1 ? " · complete" : ""}</p>
      </div>;
    })}</div>
    <div className="wrap sort-compare-controls"><button className="secondary" onClick={() => setStep(0)}>Restart</button><button className="secondary" disabled={!step} onClick={() => setStep(step - 1)}>← Step</button><input aria-label="Comparison timeline" type="range" min={0} max={last} value={step} onChange={e => setStep(Number(e.target.value))}/><button className="secondary" disabled={step === last} onClick={() => setStep(step + 1)}>Step →</button><button className="secondary" onClick={() => setStep(last)}>End</button></div>
    <p className="help">Both implementations compare n(n − 1)/2 pairs in these versions. Bubble sort swaps adjacent inversions; selection sort chooses one minimum per pass and swaps at most once per pass. These counters do not measure CPU time or memory.</p>
  </section>;
}

export default function Lab({
  id,
  input,
  onInput,
  home = false,
  choose,
  expand,
  large = false,
  stored,
  save,
}: {
  stored?: string;
  save: (k: string, v: string) => void;
  id: string;
  input: Input;
  onInput: (v: Input) => void;
  home?: boolean;
  choose: (v: string) => void;
  expand: () => void;
  large?: boolean;
}) {
  const [a, t] = input,
    steps = useMemo(() => trace(id, a, t), [a, t, id]),
    last = steps.length - 1;
  const [pos, set] = useState(home && id === "bubble" ? 7 : 0),
    [speed, pace] = useState(1),
    [playing, play] = useState(false),
    [editing, edit] = useState(false),
    [comparing, compare] = useState(false),
    [raw, text] = useState(a.join(", ")),
    [target, change] = useState(String(t)),
    [error, fail] = useState(""),
    [num, value] = useState("6"),
    [idx, index] = useState("0");
  const p = Math.min(pos, last),
    f = steps[p],
    bars = ["bubble", "selection", "insertion"].includes(id),
    sorted = ["binary", "lower", "upper", "pair"].includes(id),
    hasTarget = sorted || ["linear", "count", "add"].includes(id);
  function seek(v: number) {
    play(false);
    set(Math.min(last, Math.max(0, v)));
  }
  useEffect(() => {
    if (!playing) return;
    if (p === last) return;
    const handle = setTimeout(() => {
      set(p + 1);
      if (p + 1 === last) play(false);
    }, (bars ? 480 : 950) / speed);
    return () => clearTimeout(handle);
  }, [p, last, playing, speed, bars]);
  function apply(b: number[], v = t) {
    if (
      b.length > (bars ? 14 : 12) ||
      !b.concat(v).every((x) => Number.isInteger(x) && x >= -99 && x <= 99)
    ) {
      fail(`Use up to ${bars ? 14 : 12} integers from −99 to 99.`);
      return;
    }
    if (sorted && b.some((x, i) => i > 0 && x < b[i - 1])) {
      fail("Use ascending order for this algorithm.");
      return;
    }
    fail("");
    seek(0);
    onInput([b, v]);
    text(b.join(", "));
    change(String(v));
    edit(false);
  }
  function shuffle() {
    const b = Array.from(
      { length: a.length || 7 },
      () => Math.floor(Math.random() * 89) + 10,
    );
    if (sorted) b.sort((x, y) => x - y);
    apply(
      b,
      ["linear", "binary", "lower", "upper"].includes(id)
        ? b[Math.floor(Math.random() * b.length)]
        : t,
    );
  }
  const ds = ["array", "stack", "queue"].includes(id);
  return (
    <section className={"lab panel " + (home ? "demo" : "full")}>
      <header className="row">
        <ChartNoAxesColumn size={21} color="var(--blue)" strokeWidth={2.6} />
        <label className="selectTitle">
          {get(id).name}
          <ChevronDown size={16} />
          <select
            aria-label="Select visualization"
            value={id}
            onChange={(e) => {
              seek(0);
              choose(e.target.value);
            }}
          >
            {labs.map((k) => (
              <option key={k} value={k}>
                {get(k).name}
              </option>
            ))}
          </select>
        </label>
        <span className="grow" />
        {!home && (
          <button
            title="Edit input"
            onClick={() => {
              edit(!editing);
              play(false);
            }}
          >
            <Settings2 />
          </button>
        )}
        <button title="Randomize input" onClick={shuffle}>
          <Shuffle />
        </button>
        <button
          title={large ? "Collapse" : "Expand visualization"}
          onClick={expand}
        >
          {large ? <Minimize /> : <Maximize />}
        </button>
      </header>
      {!home && bars && <div className="inputLine wrap"><button className="secondary" aria-expanded={comparing} onClick={() => compare(!comparing)}>{comparing ? "Hide comparison" : "Compare sorting strategies"}</button><span>Compare reference algorithms on this input</span></div>}
      {!home && bars && comparing && <SortComparison key={JSON.stringify(a)} input={a} />}
      {!home && !editing && (
        <div className="inputLine wrap">
          <button
            onClick={() => {
              edit(true);
              play(false);
            }}
          >
            Edit input
          </button>
          <code className="grow">
            {id === "fib"
              ? `Table index n = ${a.length}`
              : `[${a.join(", ")}]${hasTarget ? "  t = " + t : ""}`}
          </code>
          <button onClick={() => save("example-" + id, JSON.stringify(input))}>
            {stored === JSON.stringify(input) ? "Saved ✓" : "Save"}
          </button>
          {stored && stored !== JSON.stringify(input) && (
            <button onClick={() => apply(...(JSON.parse(stored) as Input))}>
              Load
            </button>
          )}
        </div>
      )}
      {editing && (
        <form
          className="inset wrap"
          onSubmit={(e) => {
            e.preventDefault();
            apply(
              raw.trim()
                ? raw
                    .trim()
                    .split(/[,\s]+/)
                    .map(Number)
                : [],
              target.trim() ? Number(target) : NaN,
            );
          }}
        >
          {id === "fib" ? (
            <label className="grow">
              n (0–12)
              <input
                type="number"
                min="0"
                max="12"
                value={raw ? raw.split(",").length : 0}
                onChange={(e) =>
                  text(
                    Array.from(
                      { length: Math.max(0, Math.min(12, +e.target.value)) },
                      (_, i) => i + 1,
                    ).join(", "),
                  )
                }
              />
            </label>
          ) : (
            <label className="grow">
              Input array
              <input value={raw} onChange={(e) => text(e.target.value)} />
            </label>
          )}
          {hasTarget && (
            <label>
              t
              <input
                style={{ width: 68 }}
                value={target}
                onChange={(e) => change(e.target.value)}
              />
            </label>
          )}
          <button className="primary">Apply</button>
          <button
            type="button"
            className="secondary"
            onClick={() => apply(...sample(id))}
          >
            Default
          </button>
        </form>
      )}
      {!home && ds && (
        <div className="inset wrap">
          {id === "array" && (
            <label>
              Index
              <input
                type="number"
                min="0"
                max={a.length}
                value={idx}
                onChange={(e) => index(e.target.value)}
              />
            </label>
          )}
          <label>
            Value
            <input
              type="number"
              value={num}
              onChange={(e) => value(e.target.value)}
            />
          </label>
          <button
            className="secondary"
            onClick={() => {
              let b = a.slice();
              if (
                id === "array" &&
                (!Number.isInteger(+idx) || +idx < 0 || +idx > b.length)
              )
                return fail("Index outside the array.");
              b.splice(id === "array" ? +idx : b.length, 0, num ? +num : NaN);
              apply(b);
            }}
          >
            {id === "array" ? "Insert" : id === "stack" ? "Push" : "Enqueue"}
          </button>
          <button
            className="secondary"
            onClick={() => {
              const b = a.slice(),
                i = id === "array" ? +idx : id === "stack" ? b.length - 1 : 0;
              if (!Number.isInteger(i) || i < 0 || i >= b.length)
                return fail("Nothing to remove here.");
              b.splice(i, 1);
              apply(b);
            }}
          >
            {id === "array" ? "Delete" : id === "stack" ? "Pop" : "Dequeue"}
          </button>
        </div>
      )}
      {error && <p className="inset error">{error}</p>}
      <div className="plot">
        {hasTarget && <span className="target">t = {t}</span>}
        {id === "stack" || id === "queue" ? <ContainerView frame={f} kind={id} /> : <Chart
          f={f}
          bars={bars}
          inspect={
            !home && id === "fib"
              ? (i) => seek(i < 2 ? i : 2 * i - 1)
              : undefined
          }
        />}
      </div>
      <div className="controls row">
        <button title="Restart" onClick={() => seek(0)}>
          <RotateCcw />
        </button>
        <button title="Previous step" disabled={!p} onClick={() => seek(p - 1)}>
          <StepBack />
        </button>
        <button
          className="round"
          title={playing ? "Pause" : "Play"}
          onClick={() => {
            if (p === last) set(0);
            play(!playing);
          }}
        >
          {playing ? (
            <Pause fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
        <button
          title="Next step"
          disabled={p === last}
          onClick={() => seek(p + 1)}
        >
          <StepForward />
        </button>
        <input
          aria-label="Execution step"
          type="range"
          min="0"
          max={last}
          value={p}
          onChange={(e) => seek(+e.target.value)}
          style={{
            background: `linear-gradient(90deg,var(--blue) ${(p / (last || 1)) * 100}%,var(--line2) 0)`,
          }}
        />
        <label className="speed">
          {speed}× <ChevronDown size={14} />
          <select
            aria-label="Playback speed"
            value={speed}
            onChange={(e) => pace(+e.target.value)}
          >
            {[0.25, 0.5, 1, 1.5, 2, 4].map((v) => (
              <option key={v} value={v}>
                {v}×
              </option>
            ))}
          </select>
        </label>
      </div>
      {!home && (
        <>
          <div className="inset state">
            <div className="wrap">
              <strong>{f.message}</strong>
              <span className="grow" />
              Step {p + 1} / {last + 1}
            </div>
            {id === "fib" && (
              <p className="help">Select a cell to revisit its calculation.</p>
            )}
            {id === "insertion" && <p className="help">Purple marks a sorted prefix between passes, not permanently fixed positions.</p>}
            {sorted && (
              <p className="help">
                L = left · R = right{id === "pair" ? "" : " · M = middle"}
                {["lower", "upper"].includes(id) ? " · right is exclusive" : ""}
              </p>
            )}
            <code>
              {f.vars} {bars && ` • ${f.checks} comparisons • ${f.swaps} swaps`}
            </code>
          </div>
          <div className="inset pseudo">
            <small>REFERENCE PSEUDOCODE</small>
            {pseudo[id].map(
              (s, i) =>
                s && (
                  <code key={i} className={i === f.line ? "lit" : ""}>
                    {i + 1}　{s}
                  </code>
                ),
            )}
          </div>
          <details className="inset history">
            <summary>Execution history · {steps.length} steps</summary>
            <div>
              {steps.map((ev, i) => (
                <button
                  className={p === i ? "lit" : ""}
                  key={i}
                  onClick={() => seek(i)}
                >
                  {i + 1}. {ev.message}
                </button>
              ))}
            </div>
          </details>
        </>
      )}
    </section>
  );
}
