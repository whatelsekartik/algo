"use client";
import { useState } from "react";
import { ReadingBanner } from "./reading";
import { Player } from "./studio/player";
import { execute } from "./runner";
import {
  buildJavaScriptHarness,
  buildPythonTraceScript,
  framesToRun,
  OWN_TRACE_FRAME_CAP,
  parsePythonTraceOutput,
  runToFrames,
} from "./own-trace";
import { runPython } from "./pyodide-run";
import type { Run } from "./studio/sandbox";

const PY_EXAMPLE = `def solve(data):
    nums = data["nums"]
    target = data["target"]
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`;

const JS_EXAMPLE = `function solve(data) {
  const nums = data.nums;
  const target = data.target;
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`;

const DEFAULT_INPUT = `{
  "nums": [2, 7, 11, 15],
  "target": 9
}`;

type Lang = "python" | "js";

export default function OwnTraceLab() {
  const [lang, setLang] = useState<Lang>("python");
  const [code, setCode] = useState(PY_EXAMPLE);
  const [inputText, setInputText] = useState(DEFAULT_INPUT);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [run, setRun] = useState<Run | null>(null);
  const [pos, setPos] = useState(0);
  const [seq, setSeq] = useState(0);

  function switchLang(next: Lang) {
    setLang(next);
    setCode(next === "python" ? PY_EXAMPLE : JS_EXAMPLE);
    setRun(null);
    setError("");
    setPos(0);
  }

  async function trace() {
    setBusy(true);
    setError("");
    setRun(null);
    setPos(0);
    try {
      let data: unknown;
      try {
        data = JSON.parse(inputText);
      } catch {
        throw Error("Input is not valid JSON.");
      }
      const lineCount = code.split("\n").length;
      if (lang === "python") {
        const out = await runPython(buildPythonTraceScript(code, inputText));
        const parsed = parsePythonTraceOutput(out.stdout);
        if (parsed.error && parsed.frames.length === 0) {
          throw Error(
            parsed.error + (parsed.log ? "\n" + parsed.log : ""),
          );
        }
        setRun(
          framesToRun(
            parsed.frames,
            lineCount,
            parsed.result,
            parsed.log,
            Boolean(parsed.error),
          ),
        );
        if (parsed.error) {
          setError(parsed.error + " — showing the partial trace.");
        }
      } else {
        const raw = await execute(
          buildJavaScriptHarness(code, data),
          null,
          0,
          true,
        );
        setRun(
          framesToRun(
            runToFrames(raw),
            lineCount,
            raw.result,
            raw.log,
            raw.truncated,
          ),
        );
      }
      setSeq((s) => s + 1);
    } catch (e) {
      setError(String((e as Error)?.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="workspace prep-page">
      <div className="crumb">Trace your own code</div>
      <ReadingBanner kind="own-trace" title="Trace your own code" />
      <div className="graph-intro">
        <div>
          <small>PASTE · TRACE · STEP THROUGH IT</small>
          <p>
            Bring your own code: define <code>solve(data)</code> and return the
            answer, or (Python only) write top-level statements using the{" "}
            <code>data</code> variable. Python traces locally in your browser
            via Pyodide; JavaScript runs in the sandboxed QuickJS worker. The
            largest watched array becomes the strip, integer variables named
            like <code>i</code>, <code>lo</code> or <code>right</code> become
            pointers, and every snapshot is capped and validated before it
            renders — the same frame schema as the pattern packs. For
            per-step JavaScript frames, use braces around loop and{" "}
            <code>if</code> bodies.
          </p>
        </div>
      </div>

      <div className="wrap">
        <button
          className={lang === "python" ? "primary" : "secondary"}
          onClick={() => switchLang("python")}
        >
          Python
        </button>{" "}
        <button
          className={lang === "js" ? "primary" : "secondary"}
          onClick={() => switchLang("js")}
        >
          JavaScript
        </button>
      </div>
      <textarea
        aria-label="Your code"
        rows={14}
        spellCheck={false}
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
      <textarea
        aria-label="Input JSON"
        rows={4}
        spellCheck={false}
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />
      <div className="wrap">
        <button className="primary" disabled={busy} onClick={trace}>
          {busy ? "Tracing…" : "Trace my code"}
        </button>{" "}
        <small>
          Up to {OWN_TRACE_FRAME_CAP} frames. Keep inputs small; if the
          partial trace stops early, the limit was hit.
        </small>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {run && run.log ? <pre>{run.log}</pre> : null}
      {run && (
        <Player
          key={seq}
          run={run}
          mode="sequence"
          view="strip"
          lines={code.split("\n")}
          pos={pos}
          move={setPos}
        />
      )}
      {run && (
        <p>
          Result: <code>{JSON.stringify(run.result)}</code>
        </p>
      )}
    </div>
  );
}
