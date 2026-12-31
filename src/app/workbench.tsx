"use client";
import { useState, useEffect } from "react";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { execute, preloadPython } from "./runner";
import { runProgram } from "./evaluation";
import Source from "./studio/source";
import { preloadNative } from "./native-run";
import { NATIVE_RUNTIME, type NativeLanguage } from "./native-runtime";
const extensions = [undefined, python(), cpp(), java()];
export function NativeStatus({ lang }: { lang: NativeLanguage }) {
  const name = NATIVE_RUNTIME[lang].name;
  const [status, setStatus] = useState(
      "Loading " + name + " browser compiler…",
    ),
    [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    preloadNative(lang).then(
      () => {
        if (active) setStatus(name + " ready · runs in your browser");
      },
      (error) => {
        if (active) setStatus(name + ": " + error.message);
      },
    );
    return () => {
      active = false;
    };
  }, [lang, name, attempt]);
  return (
    <div key={lang}>
      <small role="status">{status}</small>
      <small>
        {lang === 2
          ? "C++17 · standard STL headers"
          : "Java · public static void main · TeaVM standard library"}
      </small>
      {!status.includes("ready ·") && !status.startsWith("Loading") && (
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setStatus("Loading " + name + " browser compiler…");
            retry((n) => n + 1);
          }}
        >
          Retry {name}
        </button>
      )}
    </div>
  );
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
  // Warm Python only when selected; the native status warms its compiler.
  useEffect(() => {
    if (lang === 1) preloadPython().catch(() => {});
  }, [lang]);
  async function run() {
    wait(true);
    print("");
    try {
      const text = lang
        ? (await runProgram(lang, source, stdin)).stdout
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
                <NativeStatus key={lang} lang={lang === 2 ? 2 : 3} />
                <p>
                  Compiles and runs locally in your browser. First use downloads
                  the compiler.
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
