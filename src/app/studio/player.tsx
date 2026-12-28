"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  SkipBack,
  SkipForward,
  StepBack,
  StepForward,
} from "lucide-react";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { type Scalar, type State, dependencies, timeline } from "./events";
import type { Run } from "./sandbox";
import { Network } from "./network";
import type { Mode } from "./model";
import { PatternScene } from "./packs/renderers";
import type { View } from "./packs/define";
import { Chart } from "../lab";
import dynamic from "next/dynamic";
import {
  analyzeOverlap,
  cellStatus,
  type OverlapAnalysis,
} from "./overlap";
import { callsToCity, tableToTerrain } from "./layout3d";

const Scene3D = dynamic(() => import("./scene3d"), {
  ssr: false,
  loading: () => <p className="help">Loading 3D scene…</p>,
});

/** Live overlap counters + grayscale legend (shape, not color, encodes status). */
export function OverlapMeter({ overlap }: { overlap: OverlapAnalysis }) {
  const c = overlap.counts;
  if (!c.total) return null;
  return (
    <div className="ovlMeter" role="status" aria-label="Overlapping subproblem counters">
      <span>
        Total Calls <b>{c.total}</b>
      </span>
      <span>
        Recomputed <b>{c.recomputed}</b>
      </span>
      <span>
        Cache Hits <b>{c.cacheHits}</b>
      </span>
      <span>
        Calls Saved <b>{c.callsSaved}</b>
      </span>
      <span className="ovlLegend">
        <i className="ovlSw ovl-compute" /> first compute
        <i className="ovlSw ovl-recompute" /> recompute
        <i className="ovlSw ovl-hit" /> cache hit
        <i className="ovlSw ovl-shared" /> shared cell
      </span>
    </div>
  );
}
const label = (x: Scalar) => (x === null ? "·" : String(x));
function Strip({
  values,
  name,
  active = [],
  fixed = [],
  labels = [],
  mode,
}: {
  values: Scalar[];
  name: string;
  active?: number[];
  fixed?: number[];
  labels?: Scalar[];
  mode?: string;
}) {
  return (
    <div className={"strip " + mode}>
      <small>{name}</small>
      <div>
        {values.map((v, i) => (
          <span
            key={i}
            className={
              active.includes(i) ? "hot" : fixed.includes(i) ? "dimmed" : ""
            }
          >
            <b>{label(v)}</b>
            <small>{label(labels[i] ?? i)}</small>
          </span>
        ))}
        {!values.length && <small>Empty</small>}
      </div>
    </div>
  );
}
function Matrix({ s, overlap }: { s: State; overlap?: OverlapAnalysis }) {
  const [pin, select] = useState("");
  const last = s.event.cell?.at.join() ?? "";
  const key = s.cells.has(pin) ? pin : last,
    deps = dependencies(s, key),
    cell = s.cells.get(key);
  const matrix = s.board.length
    ? s.board
    : s.rows.map((_, i) =>
        s.cols.map((_, j) => s.cells.get([i, j].join())?.value ?? null),
      );
  return (
    <div className="matrix">
      <table>
        <thead>
          <tr>
            <th />
            {s.cols.map((v, i) => (
              <th key={i}>{label(v)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              <th>{label(s.rows[i] ?? i)}</th>
              {row.map((v, j) => {
                const id = i + "," + j,
                  k = i * row.length + j;
                const base =
                  key === id || s.active.includes(k)
                    ? "hot"
                    : deps.has(id) || s.fixed.includes(k)
                      ? "depends"
                      : "";
                const ovl = overlap ? cellStatus(overlap, id) : null;
                const style = ovl ? (base + " ovl-" + ovl).trim() : base;
                return (
                  <td key={id} className={style}>
                    {s.cells.has(id) ? (
                      <button
                        aria-label={"Inspect cell " + id}
                        onClick={() => select(pin === id ? "" : id)}
                      >
                        {label(v)}
                      </button>
                    ) : (
                      label(v)
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {cell && (
        <p>
          Cell [{key}] = {label(cell.value)} ·{" "}
          {cell.deps.length
            ? "Reads " + cell.deps.map((d) => "[" + d + "]").join(", ")
            : "Base state"}
          . Teal includes earlier dependencies.{" "}
          {pin && (
            <button className="link" onClick={() => select("")}>
              Follow playback
            </button>
          )}
        </p>
      )}
    </div>
  );
}
export function SceneView({
  s,
  mode,
  view,
  layout,
  pick,
  overlap,
}: {
  s: State;
  mode: Mode | string;
  view?: View;
  layout?: string;
  pick?: (i: number) => void;
  overlap?: OverlapAnalysis;
}) {
  const [dim, setDim] = useState<"2d" | "3d">("2d");
  const eligible =
    mode === "calls" || mode === "table" || view === "recursion";
  const terrain = useMemo(
    () => (eligible && (s.rows.length || s.board.length) ? tableToTerrain(s) : null),
    [eligible, s],
  );
  const city = useMemo(
    () => (eligible && s.nodes.length ? callsToCity(s.nodes, s.edges) : null),
    [eligible, s],
  );
  const show3d = dim === "3d" && (terrain || city);
  const matrixNode = <Matrix s={s} overlap={overlap} />;
  return (
    <>
      {eligible && (terrain || city) && (
        <div className="wrap dimToggle">
          <button
            className={"secondary" + (dim === "2d" ? " hot" : "")}
            aria-pressed={dim === "2d"}
            onClick={() => setDim("2d")}
          >
            2D blueprint
          </button>
          <button
            className={"secondary" + (dim === "3d" ? " hot" : "")}
            aria-pressed={dim === "3d"}
            onClick={() => setDim("3d")}
          >
            3D {terrain ? "landscape" : "recursion city"}
          </button>
          <small className="help">
            {terrain
              ? "Height = cell value · ink ridge = backtracking path"
              : "Duplicates stack · dashed = recompute · dotted wireframe = cache hit"}
          </small>
        </div>
      )}
      <div className="scene plot">
        {show3d ? (
          terrain ? (
            <Scene3D kind="table" terrain={terrain} />
          ) : (
            <Scene3D
              kind="city"
              city={city!}
              marks={overlap?.nodeMarks}
            />
          )
        ) : view ? (
          <PatternScene
            s={s}
            view={view}
            mode={mode}
            matrix={matrixNode}
            overlap={overlap}
          />
        ) : (
          <>
            {s.nodes.length > 0 && (
              <Network
                s={s}
                layout={
                  mode === "graph"
                    ? layout
                    : mode === "geometry"
                      ? "geometry"
                      : "tree"
                }
                pick={pick}
              />
            )}
            {(s.rows.length > 0 || s.board.length > 0) && matrixNode}
            {mode === "ring" ? (
              <div className="ring">
                {s.values.map((v, i) => {
                  const t = (2 * Math.PI * i) / s.values.length;
                  return (
                    <b
                      key={i}
                      className={s.active.includes(i) ? "hot" : ""}
                      style={{
                        left: 130 + 99 * Math.sin(t),
                        top: 130 - 99 * Math.cos(t),
                      }}
                    >
                      {label(v)}
                      <small>{i}</small>
                    </b>
                  );
                })}
              </div>
            ) : ["bubble", "insertion", "selection"].includes(mode) &&
              s.values.every(Number.isFinite) ? (
              <Chart
                bars
                f={{
                  a: s.values as number[],
                  active: s.active,
                  fixed: s.fixed,
                  message: "",
                  line: 0,
                  checks: 0,
                  swaps: 0,
                  vars: "",
                }}
              />
            ) : (
              (s.values.length > 0 ||
                (!s.nodes.length && !s.rows.length && !s.board.length)) && (
                <Strip
                  values={s.values}
                  name={
                    mode === "memory"
                      ? "HEAP · MODEL"
                      : mode === "text"
                        ? "TEXT"
                        : mode === "buckets"
                          ? "BUCKETS"
                          : mode === "stack"
                            ? "STACK"
                            : mode === "queue"
                              ? "FRONT → REAR"
                              : "VALUES"
                  }
                  active={s.active}
                  fixed={s.fixed}
                  labels={s.nodes.length ? [] : s.labels}
                  mode={mode}
                />
              )
            )}
            {!!s.aux.length && (
              <Strip
                values={s.aux}
                name={mode === "text" ? "PATTERN / WORK" : "WORK"}
              />
            )}
          </>
        )}
      </div>
      {overlap && <OverlapMeter overlap={overlap} />}
      <div className="inspector">
        {view !== "buffer" &&
          (s.stack.length > 0 || mode === "calls" || mode === "memory") && (
            <Strip values={s.stack} name="STACK · TOP LAST" />
          )}
        {view !== "buffer" && (s.queue.length > 0 || mode === "graph") && (
          <Strip values={s.queue} name="FRONTIER" />
        )}
        <div className="wrap">
          {Object.entries(s.vars).map(([k, v]) => (
            <code key={k}>
              <small>{k} </small>
              {Array.isArray(v)
                ? "[" + v.map(label).join(", ") + "]"
                : label(v)}
            </code>
          ))}
        </div>
      </div>
    </>
  );
}
export function Player({
  run,
  mode,
  lines = [],
  view,
  locked = false,
  layout,
  pick,
  pos,
  move,
  onPredict,
}: {
  run: Run;
  mode: string;
  lines?: string[];
  view?: View;
  locked?: boolean;
  layout?: string;
  pick?: (i: number) => void;
  pos: number;
  move: (p: number) => void;
  /** Fired once per step position with the first prediction's outcome. */
  onPredict?: (hit: boolean) => void;
}) {
  const track = useMemo(() => timeline(run.events), [run]);
  const [prediction, predict] = useState(""),
    [verdict, answer] = useState("");
  const attempted = useRef<Set<number>>(new Set());
  const [speed, setSpeed] = useState(1),
    [playing, play] = useState(false);
  const last = track.events.length - 1;
  const p = Math.max(0, Math.min(last, pos)),
    s = track.at(p + 1),
    ev = s.event;
  const overlap = useMemo(
    () =>
      mode === "calls" || mode === "table" || view === "recursion"
        ? analyzeOverlap(track.events.slice(0, p + 1))
        : undefined,
    [track, p, mode, view],
  );
  function seek(i: number) {
    play(false);
    move(Math.max(0, Math.min(locked ? p : last, i)));
  }
  function toggle() {
    if (locked) return;
    if (p === last) move(0);
    play(!playing);
  }
  useEffect(() => {
    if (locked || !playing || p === last) return;
    const timer = setTimeout(() => {
      move(p + 1);
      if (p + 1 === last) play(false);
    }, 820 / speed);
    return () => clearTimeout(timer);
  }, [playing, p, last, speed, move, locked]);
  const start = Math.max(0, Math.min(last - 49, p - 20));
  if (last < 0)
    return (
      <p className="inset">
        Output only. Add trace events to visualize this run.
      </p>
    );
  return (
    <div
      className="transport"
      tabIndex={0}
      aria-label="Playback. Use arrow keys to step or space to play."
      onKeyDown={(e) => {
        if (e.currentTarget !== e.target) return;
        if (["ArrowRight", "ArrowLeft", "Home", "End", " "].includes(e.key)) {
          e.preventDefault();
          if (e.key === " ") toggle();
          else
            seek(
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? last
                  : p + (e.key === "ArrowRight" ? 1 : -1),
            );
        }
      }}
    >
      <SceneView view={view} s={s} mode={mode} layout={layout} pick={pick} overlap={overlap} />
      <div className="deck wrap">
        <button title="Beginning" className="transition-transform duration-150 active:scale-75 motion-reduce:transition-none motion-reduce:active:scale-100" disabled={!p} onClick={() => seek(0)}>
          <SkipBack />
        </button>
        <button title="Previous step" className="transition-transform duration-150 active:scale-75 motion-reduce:transition-none motion-reduce:active:scale-100" disabled={!p} onClick={() => seek(p - 1)}>
          <StepBack />
        </button>
        <SvgPathMorphing
          size={20}
          strokeWidth={2.2}
          playing={playing}
          onToggle={toggle}
          title={playing ? "Pause" : "Play"}
          disabled={locked || last === 0}
          className="round"
        />
        <button
          title="Next step"
          className="transition-transform duration-150 active:scale-75 motion-reduce:transition-none motion-reduce:active:scale-100"
          disabled={locked || p === last}
          onClick={() => seek(p + 1)}
        >
          <StepForward />
        </button>
        <button title="End" className="transition-transform duration-150 active:scale-75 motion-reduce:transition-none motion-reduce:active:scale-100" disabled={locked || p === last} onClick={() => seek(last)}>
          <SkipForward />
        </button>
        <input
          className="grow"
          aria-label="Execution step"
          type="range"
          min="0"
          max={locked ? p : last}
          value={p}
          onChange={(e) => seek(+e.target.value)}
        />
        <small>
          {p + 1} / {last + 1}
        </small>
        <select
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => setSpeed(+e.target.value)}
        >
          {[0.25, 0.5, 1, 1.5, 2, 4].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
      </div>
      <div className="inset">
        <small>
          {ev.type.toUpperCase()} {ev.source > 0 && " · LINE " + ev.source}
        </small>
        <p aria-live="polite">{ev.message}</p>
        {run.truncated && (
          <p className="error">
            Trace limit reached. Only the first events are shown.
          </p>
        )}
        {lines.length > 0 && (
          <div className="pseudo">
            {lines.map((l, i) => (
              <code key={i} className={ev.line === i + 1 ? "lit" : ""}>
                {i + 1}　{l}
              </code>
            ))}
          </div>
        )}
        {p < last && (
          <details className="predict" key={p} open={locked || undefined}>
            <summary>Predict the next operation</summary>
            <p className="help">Which recorded event comes next?</p>
            <div className="wrap">
              {[
                ...new Set([
                  track.events[p + 1].type,
                  ...track.events.map((x) => x.type),
                  "return",
                  "compare",
                  "insert",
                ]),
              ]
                .slice(0, 4)
                .sort()
                .map((type) => (
                  <button
                    key={type}
                    className="secondary"
                    onClick={() => {
                      predict(String(p));
                      if (!attempted.current.has(p)) {
                        attempted.current.add(p);
                        onPredict?.(type === track.events[p + 1].type);
                      }
                      if (locked) {
                        if (type === track.events[p + 1].type) {
                          move(p + 1);
                          predict("");
                        } else
                          answer(
                            "Try again. Follow the next branch from the highlighted line.",
                          );
                        return;
                      }
                      answer(
                        (type === track.events[p + 1].type
                          ? "Correct. "
                          : "Next comes " + track.events[p + 1].type + ". ") +
                          track.events[p + 1].message,
                      );
                    }}
                  >
                    {type}
                  </button>
                ))}
            </div>
            {prediction === String(p) && <p role="status">{verdict}</p>}
          </details>
        )}
        <details className="history">
          <summary>Execution history · {run.events.length} events</summary>
          <div>
            {run.events
              .slice(start, locked ? p + 1 : start + 50)
              .map((e, i) => (
                <button
                  key={i + start}
                  className={p === i + start ? "lit" : ""}
                  onClick={() => seek(i + start)}
                >
                  {i + start + 1}. {e.message}
                </button>
              ))}
          </div>
        </details>
      </div>
    </div>
  );
}
