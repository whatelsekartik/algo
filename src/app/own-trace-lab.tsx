"use client";
import { useEffect, useRef, useState } from "react";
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
import { preloadPython, runPython } from "./pyodide-run";
import type { Run } from "./studio/sandbox";
import {
  findFailureFrame,
  generateEdgeCases,
  oneLineDiagnosis,
  pickBreakCandidate,
  type BreakResult,
} from "./failure";
import { shareReplay } from "./replay-share";

type Once = { run: Run | null; error: string | null };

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
  const [pyState, setPyState] = useState<"idle" | "ready" | "error">("idle");
  const [pyBusy, setPyBusy] = useState(true); // default language is Python
  const pyAttempted = useRef(false);

  // Start loading Pyodide as soon as the user switches to Python (not
  // only on Trace), behind a clean status line. The worker chunk and
  // the CDN runtime stay out of the initial bundle either way.
  // State changes happen in the promise callbacks, never synchronously
  // in the effect body; the ref guards one attempt per switch.
  useEffect(() => {
    if (lang !== "python" || pyAttempted.current) return;
    pyAttempted.current = true;
    let alive = true;
    preloadPython()
      .then(() => {
        if (!alive) return;
        setPyState("ready");
        setPyBusy(false);
      })
      .catch(() => {
        if (!alive) return;
        setPyState("error");
        setPyBusy(false);
      });
    return () => {
      alive = false;
    };
  }, [lang]);

  function switchLang(next: Lang) {
    setLang(next);
    setCode(next === "python" ? PY_EXAMPLE : JS_EXAMPLE);
    setRun(null);
    setError("");
    setPos(0);
    if (next === "python") {
      setPyBusy(pyState !== "ready");
    } else {
      pyAttempted.current = false;
      setPyBusy(false);
    }
  }

  const [diagnosis, setDiagnosis] = useState("");
  const [shareNote, setShareNote] = useState("");

  /** One trace of (code, input) in the current language. Never throws. */
  async function runOnce(forCode: string, forInput: string): Promise<Once> {
    try {
      const lineCount = forCode.split("\n").length;
      if (lang === "python") {
        const out = await runPython(buildPythonTraceScript(forCode, forInput));
        const parsed = parsePythonTraceOutput(out.stdout);
        if (parsed.error && parsed.frames.length === 0)
          return {
            run: null,
            error: parsed.error + (parsed.log ? "\n" + parsed.log : ""),
          };
        return {
          run: framesToRun(
            parsed.frames,
            lineCount,
            parsed.result,
            parsed.log,
            Boolean(parsed.error),
          ),
          error: parsed.error,
        };
      }
      let data: unknown;
      try {
        data = JSON.parse(forInput);
      } catch {
        return { run: null, error: "Input is not valid JSON." };
      }
      const raw = await execute(
        buildJavaScriptHarness(forCode, data),
        null,
        0,
        true,
      );
      return {
        run: framesToRun(
          runToFrames(raw),
          lineCount,
          raw.result,
          raw.log,
          raw.truncated,
        ),
        error: null,
      };
    } catch (e) {
      return { run: null, error: String((e as Error)?.message || e) };
    }
  }

  function failureOf(r: Run | null) {
    if (!r) return null;
    const frames = r.events.map((e) => ({
      type: e.type,
      message: e.message,
      line: e.line || e.source,
    }));
    const hit = findFailureFrame(frames, { truncated: r.truncated });
    return hit
      ? { ...hit, text: oneLineDiagnosis(frames[hit.index], hit.reason) }
      : null;
  }

  function showRun(r: Run, note?: string) {
    setRun(r);
    setSeq((s) => s + 1);
    const f = failureOf(r);
    if (f) {
      setPos(f.index);
      setDiagnosis((note ? note + " — " : "") + f.text);
    } else {
      setPos(0);
      setDiagnosis(note || "");
    }
  }

  async function trace() {
    setBusy(true);
    setError("");
    setDiagnosis("");
    setShareNote("");
    setRun(null);
    setPos(0);
    try {
      JSON.parse(inputText);
    } catch {
      setError("Input is not valid JSON.");
      setBusy(false);
      return;
    }
    const { run: r, error: err } = await runOnce(code, inputText);
    if (!r) setError(err || "Trace failed.");
    else {
      showRun(r);
      if (err) setError(err + " — showing the partial trace.");
    }
    setBusy(false);
  }

  function jumpToFailure() {
    const f = failureOf(run);
    if (!f) return;
    setPos(f.index);
    setDiagnosis(f.text);
  }

  /** Deterministic edge-case sweep: run every candidate, inspect the worst. */
  async function breakCode() {
    setBusy(true);
    setError("");
    setShareNote("");
    let parsedInput: unknown;
    try {
      parsedInput = JSON.parse(inputText);
    } catch {
      setError("Input is not valid JSON.");
      setBusy(false);
      return;
    }
    const candidates = generateEdgeCases(parsedInput);
    if (!candidates.length) {
      setError(
        'No array found in the input to mutate — add one (e.g. "nums": [...]).',
      );
      setBusy(false);
      return;
    }
    const results: (BreakResult & { run: Run | null })[] = [];
    for (const c of candidates) {
      const { run: r, error: err } = await runOnce(
        code,
        JSON.stringify(c.input),
      );
      results.push({
        name: c.name,
        input: c.input,
        failed: !r || Boolean(err) || r.truncated,
        frames: r ? r.events.length : 0,
        ...(err ? { error: err } : {}),
        run: r,
      });
    }
    const pick = pickBreakCandidate(results);
    const winner = results[pick];
    setInputText(JSON.stringify(winner.input, null, 2));
    const anyFailed = results.some((r) => r.failed);
    const verdict = anyFailed
      ? "Break-Your-Code: smallest failing input is the " +
        winner.name +
        " case"
      : "Break-Your-Code: nothing failed — worst case is " +
        winner.name +
        " (" +
        winner.frames +
        " frames)";
    if (winner.run) showRun(winner.run, verdict);
    else {
      setRun(null);
      setDiagnosis(verdict + (winner.error ? " — " + winner.error : ""));
    }
    setBusy(false);
  }

  async function share() {
    setShareNote("Copying link…");
    const outcome = await shareReplay({
      kind: "trace",
      targetId: lang,
      title: "Trace replay · " + lang,
      codeSnapshot: code,
      inputJson: inputText.length <= 4096 ? inputText : "{}",
      statsJson: JSON.stringify({
        lang,
        frames: run ? run.events.length : 0,
        failed: run ? run.truncated : false,
      }),
    });
    try {
      await navigator.clipboard.writeText(outcome.url);
      setShareNote("Replay link copied: " + outcome.url);
    } catch {
      setShareNote("Replay link: " + outcome.url);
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
            renders — the same frame schema as the pattern packs. For per-step
            JavaScript frames, use braces around loop and <code>if</code>{" "}
            bodies.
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
      {lang === "python" && (
        <p role="status">
          <small>
            Python runtime (Pyodide, in your browser):{" "}
            {pyBusy
              ? "loading runtime assets… (first use may take a moment)"
              : pyState === "ready"
                ? "ready"
                : pyState === "error"
                  ? "couldn't load — check your connection and retry Python"
                  : "starts loading as soon as you switch to Python"}
          </small>
        </p>
      )}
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
        <button
          className="secondary"
          disabled={busy || !run}
          onClick={jumpToFailure}
        >
          Jump to failure
        </button>{" "}
        <button className="secondary" disabled={busy} onClick={breakCode}>
          Break your code
        </button>{" "}
        <button className="secondary" disabled={busy || !run} onClick={share}>
          Share replay
        </button>{" "}
        <small>
          Up to {OWN_TRACE_FRAME_CAP} frames. Keep inputs small; if the partial
          trace stops early, the limit was hit. Break sweeps eight deterministic
          edge cases inside the sandbox bounds and opens the smallest failing
          input at the exact breaking frame.
        </small>
      </div>
      {diagnosis && (
        <p className="failureBanner" role="alert">
          <small>FAILURE FRAME · STEP {pos + 1}</small>
          {diagnosis}
        </p>
      )}
      {shareNote && (
        <p role="status">
          <code>{shareNote}</code>
        </p>
      )}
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
