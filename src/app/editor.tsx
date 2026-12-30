"use client";
import { NativeStatus, PythonStatus } from "./workbench";
import Source from "./studio/source";
import type { Run } from "./studio/sandbox";
import {
  evaluate,
  harness,
  runProgram,
  parseResults,
  testCases,
} from "./evaluation";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { useEffect, useRef, useState } from "react";
import {
  WandSparkles,
  Copy,
  Download,
  RotateCcw,
  Play,
  Trash2,
} from "lucide-react";
import { languages, get, tips } from "./course";

import { program } from "./programs";
import type { Input } from "./lab";
const extensions = [javascript(), python(), cpp(), java()];
export type Store = {
  data: Record<string, string>;
  save: (k: string, v: string) => void;
};
export default function Editor({
  id,
  input,
  practice,
  onRun,
  line,
  data,
  save,
}: {
  id: string;
  input: Input;
  practice: boolean;
  onRun: (r?: Run) => void;
  line: number;
} & Store) {
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [a, t] = input,
    lang = Number(data.lang || 0),
    key = `${practice ? "attempt" : "code"}-${id}-${lang}`,
    source = program(id, lang, a, t, practice),
    code = data[key] ?? source;
  const [feedback, msg] = useState(""),
    [busy, wait] = useState(false),
    [stdin, setStdin] = useState("");
  const update = (v: string) => {
    if (!mounted.current) return;
    save(key, v);
    msg("");
    onRun();
  };
  async function format() {
    wait(true);
    try {
      const [{ format }, babel, estree] = await Promise.all([
        import("prettier/standalone"),
        import("prettier/plugins/babel"),
        import("prettier/plugins/estree"),
      ]);
      update(await format(code, { parser: "babel", plugins: [babel, estree] }));
    } catch (e) {
      msg("Format error: " + String((e as Error).message).slice(0, 600));
    } finally {
      wait(false);
    }
  }
  const exported = lang
    ? code
    : `function emit() {} // Optional Algoground trace hook\n${code}\nconsole.log(solve([${a}], ${t}));`;
  async function run(test = false) {
    if (busy) return;
    wait(true);
    onRun();
    msg("Starting " + languages[lang] + " runtime…");
    try {
      if (lang && !test) {
        const r = await runProgram(lang, code, stdin);
        msg("Output · " + (r.stdout || "(empty)") + "\n" + r.stderr);
        return;
      }
      const cases = test ? testCases(id, input) : [input];
      const results = lang
        ? parseResults(
            (await runProgram(lang, harness(code, lang, cases))).stdout,
            lang,
            cases.length,
          )
        : [];
      const { execute } = await import("./runner");
      let passed = 0,
        out = "";
      for (const [i, c] of cases.entries()) {
        const r = lang
          ? { result: results[i], log: "", events: [], truncated: false }
          : await execute(code, ...c);
        if (!mounted.current) return;
        const { ok, expected } = evaluate(id, c, r.result);
        if (ok) passed++;
        if (!test) {
          onRun(r);
          out =
            r.log +
            "Returned: " +
            JSON.stringify(r.result) +
            "\nReference: " +
            JSON.stringify(expected) +
            (ok ? " ✓" : "");
          if (!r.events.length)
            out += "\nOutput only. Add emit(array, index) to trace your code.";
        } else {
          out +=
            (ok ? "✓" : "×") +
            " Case " +
            (i + 1) +
            " · [" +
            c[0] +
            "], " +
            c[1] +
            " → " +
            JSON.stringify(r.result) +
            (ok ? "" : " (expected " + JSON.stringify(expected) + ")") +
            "\n";
        }
      }
      if (test) {
        if (passed === cases.length) save("solved-" + id, "yes");
        else {
          save("review-" + id, "yes");
          save("revision-" + id, JSON.stringify({ stage: 0, due: Date.now() }));
        }
        out =
          passed +
          " / " +
          cases.length +
          " passed\n" +
          (passed === cases.length ? "" : get(id).mistake + "\n") +
          out;
      }
      msg(out.slice(0, 6000));
    } catch (e) {
      msg("Execution error · " + String(e).slice(0, 1000));
    } finally {
      wait(false);
    }
  }
  return (
    <section
      className="panel editor"
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          run();
        }
      }}
    >
      <header className="row">
        <select
          aria-label="Language"
          value={lang}
          disabled={busy}
          onChange={(e) => {
            save("lang", e.target.value);
            msg("");
            onRun();
          }}
        >
          {languages.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
        <span className="grow" />
        {!lang && (
          <button title="Format JavaScript" disabled={busy} onClick={format}>
            <WandSparkles />
          </button>
        )}
        <button
          disabled={busy}
          title="Restore original"
          onClick={() => update(source)}
        >
          <RotateCcw />
        </button>
        <button disabled={busy} title="Clear" onClick={() => update("")}>
          <Trash2 />
        </button>
        <button
          title="Copy"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              msg("Copied");
            } catch {
              msg("Select the text and copy manually.");
            }
          }}
        >
          <Copy />
        </button>
        <a
          title="Download"
          download={["solve.js", "solve.py", "main.cpp", "Main.java"][lang]}
          href={"data:text/plain;charset=utf-8," + encodeURIComponent(exported)}
        >
          <Download size={17} />
        </a>
      </header>
      <Source
        value={code}
        line={line}
        light={data.theme === "light"}
        height={360}
        language={extensions[lang]}
        onChange={update}
        disabled={busy}
      />
      <div className="inset">
        {lang === 0 ? (
          <>
            <p>
              Local JS sandbox · solve([{a.join(", ")}], {t})<br />
              Use console.log for output or emit(array, index) for playback.
              Only recorded operations appear.
            </p>
            <div className="wrap">
              <button
                className="primary"
                title="Ctrl + Enter"
                disabled={busy}
                onClick={() => run()}
              >
                <Play size={15} />
                Run code
              </button>
              {practice && (
                <button
                  disabled={busy}
                  className="secondary"
                  onClick={() => run(true)}
                >
                  Evaluate
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            {lang === 1 ? (
              <PythonStatus />
            ) : (
              <NativeStatus key={lang} lang={lang === 2 ? 2 : 3} />
            )}
            <p>
              {lang === 1
                ? "Python runs locally with the bundled browser runtime."
                : languages[lang] +
                  " compiles and runs locally in your browser."}{" "}
              Restore the code to load the current example. The main
              visualization remains a reference trace.
            </p>
            <label className="remote-stdin">
              Standard input (optional)
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                maxLength={8192}
                rows={3}
                placeholder="Input for your program"
              />
            </label>
            <button
              className="primary"
              title="Ctrl + Enter"
              disabled={busy}
              onClick={() => run()}
            >
              <Play size={15} /> Run code
            </button>
            {practice && (
              <>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => run(true)}
                >
                  Evaluate
                </button>
                <p>
                  Keep the example entry point. Evaluation replaces it with the
                  published test harness.
                </p>
              </>
            )}
          </>
        )}
        {feedback && <pre role="status">{feedback}</pre>}
        {practice && (
          <details>
            <summary>Reveal reference solution</summary>
            <pre>{program(id, lang, a, t)}</pre>
          </details>
        )}
        <details>
          <summary>{languages[lang]} essentials</summary>
          <p>{tips[lang]}</p>
        </details>
      </div>
    </section>
  );
}
