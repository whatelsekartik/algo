"use client";
// Replays a shared snapshot by re-executing it in the same sandboxes the
// labs use (Studio QuickJS for `studio`, Pyodide/QuickJS tracer for
// `trace`, pure engines for `arena`). Nothing stored server-side is ever
// rendered unvalidated: payloads pass validateReplayPayload again here.
import { useEffect, useMemo, useState } from "react";
import { Player } from "../../studio/player";
import { execute } from "../../runner";
import { experiment } from "../../studio/registry";
import { validateReplay } from "../../studio/packs/validate";
import type { Run } from "../../studio/sandbox";
import {
  buildJavaScriptHarness,
  buildPythonTraceScript,
  framesToRun,
  parsePythonTraceOutput,
  runToFrames,
} from "../../own-trace";
import { runPython } from "../../pyodide-run";
import {
  TrapBoard,
  IntervalBoard,
  CourseBoard,
} from "../../pattern-race-lab";
import {
  courseBrute,
  courseKahn,
  intervalsBrute,
  intervalsBroken,
  intervalsOptimal,
  trapBrute,
  trapBroken,
  trapOptimal,
  type CourseInput,
  type CourseStep,
  type Interval,
  type IntervalStep,
  type RaceStep,
  type TrapStep,
} from "../../pattern-race-engine";
import {
  decodeSharePayload,
  validateReplayPayload,
  type ReplayPayload,
} from "../../replay-model";

type ViewState =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | { phase: "ready"; payload: ReplayPayload; run?: Run | null };

function statsOf(p: ReplayPayload): Record<string, unknown> {
  try {
    const v = JSON.parse(p.statsJson || "{}");
    return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

async function runStudio(p: ReplayPayload): Promise<Run> {
  const item = experiment(p.targetId);
  if (!item) throw Error("Unknown studio experiment: " + p.targetId);
  const input = JSON.parse(p.inputJson) as unknown;
  const run = await execute(p.codeSnapshot, input, 0);
  if (item.view) validateReplay(run, p.codeSnapshot);
  return run;
}

async function runTrace(p: ReplayPayload): Promise<Run> {
  const lang = statsOf(p).lang === "js" || p.targetId === "js" ? "js" : "python";
  const lineCount = p.codeSnapshot.split("\n").length;
  if (lang === "python") {
    const out = await runPython(
      buildPythonTraceScript(p.codeSnapshot, p.inputJson),
    );
    const parsed = parsePythonTraceOutput(out.stdout);
    return framesToRun(
      parsed.frames,
      lineCount,
      parsed.result,
      parsed.log,
      Boolean(parsed.error),
    );
  }
  const raw = await execute(
    buildJavaScriptHarness(p.codeSnapshot, JSON.parse(p.inputJson)),
    null,
    0,
    true,
  );
  return framesToRun(
    runToFrames(raw),
    lineCount,
    raw.result,
    raw.log,
    raw.truncated,
  );
}

function ArenaReplay({ payload }: { payload: ReplayPayload }) {
  const stats = statsOf(payload);
  const leftId = typeof stats.left === "string" ? stats.left : "brute";
  const rightId = typeof stats.right === "string" ? stats.right : "optimal";
  const [tick, setTick] = useState(0);
  const runs = useMemo(() => {
    const input = JSON.parse(payload.inputJson) as unknown;
    const pick = (id: string): RaceStep[] => {
      if (payload.targetId === "trap") {
        const h = input as number[];
        return (id === "brute" ? trapBrute(h) : id === "broken" ? trapBroken(h) : trapOptimal(h)) as RaceStep[];
      }
      if (payload.targetId === "intervals") {
        const iv = input as Interval[];
        return (id === "brute" ? intervalsBrute(iv) : id === "broken" ? intervalsBroken(iv) : intervalsOptimal(iv)) as RaceStep[];
      }
      const c = input as CourseInput;
      return (id === "brute" ? courseBrute(c) : courseKahn(c, id === "broken")) as RaceStep[];
    };
    return { left: pick(leftId), right: pick(rightId) };
  }, [payload, leftId, rightId]);

  const maxTick = Math.max(runs.left.length, runs.right.length) - 1;
  const t = Math.min(tick, Math.max(0, maxTick));
  const board = (step: RaceStep, side: "left" | "right") => {
    if (payload.targetId === "trap") return <TrapBoard step={step as TrapStep} />;
    if (payload.targetId === "intervals")
      return <IntervalBoard step={step as IntervalStep} />;
    return <CourseBoard step={step as CourseStep} uid={"replay-" + side} />;
  };
  const ls = runs.left[Math.min(t, runs.left.length - 1)];
  const rs = runs.right[Math.min(t, runs.right.length - 1)];
  return (
    <div>
      <p className="help">
        replayed race · {payload.title} · lanes {leftId} vs {rightId} on the
        shared input
      </p>
      <div className="race-grid">
        <section className="panel race-pane">
          <div className="wrap race-head">
            <strong>{leftId}</strong>
            <span className="grow" />
            <small>{ls?.ops ?? 0} ops</small>
          </div>
          {ls && board(ls, "left")}
          <p>{ls?.message}</p>
        </section>
        <section className="panel race-pane">
          <div className="wrap race-head">
            <strong>{rightId}</strong>
            <span className="grow" />
            <small>{rs?.ops ?? 0} ops</small>
          </div>
          {rs && board(rs, "right")}
          <p>{rs?.message}</p>
        </section>
      </div>
      <input
        aria-label="Replay step"
        type="range"
        min={0}
        max={Math.max(0, maxTick)}
        value={t}
        onChange={(e) => setTick(Number(e.target.value))}
      />
      <p role="status">
        finished · left “{runs.left.at(-1)?.result}” ({runs.left.at(-1)?.ops}{" "}
        ops) · right “{runs.right.at(-1)?.result}” ({runs.right.at(-1)?.ops}{" "}
        ops)
      </p>
    </div>
  );
}

export default function ReplayView({
  initial,
  id,
}: {
  initial: ReplayPayload | null;
  id: string;
}) {
  const [state, setState] = useState<ViewState>({ phase: "loading" });
  const [pos, setPos] = useState(0);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        let payload: ReplayPayload | null = initial;
        if (!payload) {
          const token = window.location.hash.replace(/^#/, "");
          if (id === "x" && token) {
            const decoded = decodeSharePayload(token);
            if (!decoded.ok) throw Error(decoded.error);
            payload = decoded.payload;
          } else {
            const res = await fetch("/api/replays/" + id);
            const data = (await res.json().catch(() => null)) as Record<
              string,
              unknown
            > | null;
            if (!res.ok || !data)
              throw Error(
                typeof data?.error === "string"
                  ? data.error
                  : "Replay not found (it may have been shared before database sharing was enabled — use the hash link).",
              );
            const v = validateReplayPayload(data);
            if (!v.ok) throw Error(v.error);
            payload = v.payload;
          }
        }
        if (!alive || !payload) return;
        if (payload.kind === "arena") {
          if (alive) setState({ phase: "ready", payload, run: null });
          return;
        }
        const run =
          payload.kind === "studio"
            ? await runStudio(payload)
            : await runTrace(payload);
        if (alive) setState({ phase: "ready", payload, run });
      } catch (e) {
        if (alive)
          setState({
            phase: "error",
            message: String((e as Error)?.message || e),
          });
      }
    })();
    return () => {
      alive = false;
    };
  }, [id, initial]);

  if (state.phase === "loading")
    return <p role="status">Loading replay…</p>;
  if (state.phase === "error")
    return (
      <div>
        <p className="error" role="alert">
          {state.message}
        </p>
        <a href="#arena">Open the Pattern Arena →</a>
      </div>
    );
  const { payload, run } = state;
  const stats = statsOf(payload);
  return (
    <div>
      <div className="graph-intro">
        <div>
          <small>ALGOGROUND REPLAY · {payload.kind.toUpperCase()}</small>
          <h1>{payload.title}</h1>
          <p>
            target <code>{payload.targetId}</code>
            {typeof stats.events === "number" && (
              <> · {String(stats.events)} trace events</>
            )}
            {typeof stats.leftOps === "number" &&
              typeof stats.rightOps === "number" && (
                <>
                  {" "}
                  · brute {String(stats.leftOps)} ops vs optimal{" "}
                  {String(stats.rightOps)} ops
                </>
              )}
            {" "}· re-executed live in the sandbox from the shared snapshot
          </p>
        </div>
        <a className="secondary" href="#arena">
          Open in Arena →
        </a>
      </div>
      {payload.kind === "arena" ? (
        <ArenaReplay payload={payload} />
      ) : run && payload.kind === "studio" ? (
        (() => {
          const item = experiment(payload.targetId)!;
          return (
            <Player
              run={run}
              mode={item.mode}
              view={item.view}
              lines={payload.codeSnapshot === item.code ? item.pseudocode : []}
              pos={pos}
              move={setPos}
            />
          );
        })()
      ) : run ? (
        <Player
          run={run}
          mode="sequence"
          view="strip"
          lines={payload.codeSnapshot.split("\n")}
          pos={pos}
          move={setPos}
        />
      ) : null}
      <pre className="output">
        input{"  "}
        {payload.inputJson.slice(0, 400)}
      </pre>
    </div>
  );
}
