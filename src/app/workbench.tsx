"use client";
import { useState, useEffect } from "react";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { execute, preloadPython } from "./runner";
import { remote } from "./evaluation";
import Source from "./studio/source";
const extensions = [undefined, python(), cpp(), java()];
export function SandboxStatus() {
  const [status, setStatus] = useState("Checking sandbox configuration…");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/execute", { signal: controller.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((d) =>
        setStatus(
          d.configured
            ? "Remote sandbox configured"
            : "C++ and Java runner unavailable. JavaScript and Python are available locally.",
        ),
      )
      .catch(() => {
        if (!controller.signal.aborted)
          setStatus("Cannot check remote execution. Try Run again.");
      });
    return () => controller.abort();
  }, []);
  return <small role="status">{status}</small>;
}

export function PythonStatus() {
  const [status, setStatus] = useState("Loading Python runtime…");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    preloadPython().then(
      () => {
        if (active) setStatus("Python ready · runs in your browser");
      },
      (error) => {
        if (active) setStatus(error.message || "Python could not load. Retry.");
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);
  return (
    <div>
      <small role="status">{status}</small>
      {!status.startsWith("Python ready") && (
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setStatus("Loading Python runtime…");
            retry((n) => n + 1);
          }}
        >
          Retry Python
        </button>
      )}
    </div>
  );
}
export function Workbench({
  lang,
  example,
  expected,
}: {
  lang: number;
  example: string;
  expected: string;
}) {
  const [source, edit] = useState(example),
    [log, print] = useState(""),
    [busy, wait] = useState(false),
    [stdin, input] = useState("");
  // Switching to Python starts the lazy Pyodide download immediately
  // (behind runner.ts), so Run never waits on a cold CDN fetch beyond
  // the worker's own load window; failures fall back to /api/execute.
  useEffect(() => {
    if (lang === 1) preloadPython().catch(() => {});
  }, [lang]);
  async function run() {
    wait(true);
    print("");
    try {
      const text = lang
        ? (await remote(lang, source, stdin)).stdout
        : (await execute(source, [], 0, true)).log;
      print(
        (text.trim() === expected
          ? "Matches the reference output"
          : "Output differs from the reference") +
          "\n" +
          (text || "(empty)"),
      );
    } catch (e) {
      print(String(e).slice(0, 1200));
    } finally {
      wait(false);
    }
  }
  return (
    <div className="panel editor">
      <Source
        language={extensions[lang]}
        value={source}
        onChange={(s) => {
          edit(s);
          print("");
        }}
        disabled={busy}
        height={245}
      />
      <div className="inset">
        {lang !== 0 && (
          <>
            {lang === 1 ? (
              <>
                <PythonStatus />
                <p>
                  Python runs locally in your browser (Pyodide, MPL-2.0) — your
                  execution does not upload your code to the judge.
                </p>
              </>
            ) : (
              <>
                <SandboxStatus />
                <p>
                  Source and input are sent to the configured remote sandbox
                  when you run.
                </p>
              </>
            )}
            <textarea
              aria-label="Standard input"
              placeholder="Optional stdin"
              value={stdin}
              maxLength={8192}
              onChange={(e) => input(e.target.value)}
            />
          </>
        )}
        <div className="wrap">
          <button className="primary" disabled={busy} onClick={run}>
            {busy ? "Running…" : "Run example"}
          </button>
          <button
            className="secondary"
            disabled={busy}
            onClick={() => {
              edit(example);
              print("");
              input("");
            }}
          >
            Reset
          </button>
        </div>
        {log && <pre role="status">{log}</pre>}
      </div>
    </div>
  );
}
