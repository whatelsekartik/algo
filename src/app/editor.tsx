"use client";
import CodeMirror from "@uiw/react-codemirror";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { useState } from "react";
import {
  WandSparkles,
  Copy,
  Download,
  RotateCcw,
  Play,
  Trash2,
} from "lucide-react";
import { languages, get, tips } from "./course";
import { trace } from "./engine";
import { program } from "./programs";
import { Input, Chart } from "./lab";
const extensions = [javascript(), python(), cpp(), java()];
export type Store = {
  data: Record<string, string>;
  save: (k: string, v: string) => void;
};
export default function Editor({
  id,
  input,
  practice,
  data,
  save,
}: { id: string; input: Input; practice: boolean } & Store) {
  const [a, t] = input,
    lang = Number(data.lang || 0),
    key = `${practice ? "attempt" : "code"}-${id}-${lang}`,
    source = program(id, lang, a, t, practice),
    code = data[key] ?? source;
  const [feedback, msg] = useState(""),
    [busy, wait] = useState(false),
    [events, show] = useState<[number[], number[]][]>([]),
    [pos, seek] = useState(0),
    [stdin, setStdin] = useState("");
  const update = (v: string) => {
    save(key, v);
    msg("");
    show([]);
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
    if (lang !== 0) {
      if (test) return;
      wait(true);
      msg("Sending program to the configured isolated sandbox…");
      show([]);
      try {
        const response = await fetch("/api/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: ["", "python", "cpp", "java"][lang], source: code, stdin }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Execution unavailable.");
        msg([`Status: ${result.status}`, result.stdout ? `Output:\n${result.stdout}` : "Output: (empty)", result.stderr ? `Standard error:\n${result.stderr}` : "", result.compileOutput ? `Compiler output:\n${result.compileOutput}` : "", result.message ? `Sandbox message:\n${result.message}` : ""].filter(Boolean).join("\n\n"));
      } catch (e) {
        msg("Execution error: " + String((e as Error)?.message || e).slice(0, 500));
      } finally { wait(false); }
      return;
    }
    wait(true);
    msg("Starting sandbox…");
    show([]);
    seek(0);
    try {
      const { execute } = await import("./runner");
      const cases: Input[] = test
        ? [
            input,
            [[], 0],
            [[1], 1],
            [[-5, -3, -2, -1], -3],
            [[1, 2, 2, 3, 7], 2],
            [[2, 3, 7, 12], 9],
            [[1, 4, 6, 8, 9], 14],
            [[0, 0, 0], 0],
          ]
        : [input];
      let out = "",
        passed = 0;
      for (const [b, v] of cases) {
        const r = await execute(code, b, v);
        const expected = trace(id, b, v).at(-1)!.result;
        const ok =
          id === "binary" && b.includes(v)
            ? typeof r.result === "number" &&
              Number.isInteger(r.result) &&
              b[r.result] === v
            : JSON.stringify(expected) === JSON.stringify(r.result);
        if (ok) passed++;
        if (!test) {
          out = `${String(r.log)}Returned: ${JSON.stringify(r.result)}\nReference: ${JSON.stringify(expected)}${ok ? "  ✓" : ""}`;
          if (Array.isArray(r.events))
            show(
              r.events
                .filter(
                  (e) =>
                    Array.isArray(e) &&
                    e.length === 2 &&
                    e.every(
                      (q) =>
                        Array.isArray(q) &&
                        q.length <= 16 &&
                        q.every(Number.isFinite),
                    ),
                )
                .slice(0, 250),
            );
        } else
          out += `${ok ? "✓" : "×"}  [${b}], ${v} → ${JSON.stringify(r.result)}${ok ? "" : ` (expected ${JSON.stringify(expected)})`}\n`;
      }
      if (test && passed === cases.length) save("solved-" + id, "yes");
      msg(
        (test ? `${passed} / ${cases.length} tests passed\n` : "") +
          out.slice(0, 5000),
      );
    } catch (e) {
      msg(
        "Execution error: " + String((e as Error)?.message || e).slice(0, 500),
      );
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
            show([]);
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
      <CodeMirror
        value={code}
        theme="dark"
        height="335px"
        extensions={[extensions[lang]]}
        onChange={update}
        editable={!busy}
      />
      <div className="inset">
        {lang === 0 ? (
          <>
            <p>
              Local JS sandbox · solve([{a.join(", ")}], {t})<br />
              Use console.log or emit(array, index) for your own trace. The main
              visualizer runs the reference.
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
            <p>{languages[lang]} runs only when an isolated remote sandbox is configured. Your source and standard input are sent to that service. The source includes its own example input; restore it to load the current example. The main visualization remains a reference trace.</p>
            <label className="remote-stdin">Standard input (optional)<textarea value={stdin} onChange={(e) => setStdin(e.target.value)} maxLength={8192} rows={3} placeholder="Input for your program" /></label>
            <button className="primary" title="Ctrl + Enter" disabled={busy} onClick={() => run()}><Play size={15} /> Run code</button>
            {practice && <p className="help">Automated multi-case evaluation is currently available only for JavaScript. A successful run does not mark this problem solved.</p>}
          </>
        )}
        {feedback && <pre>{feedback}</pre>}
        {events.length > 0 && (
          <>
            <small>
              YOUR TRACE · {pos + 1} / {events.length}
            </small>
            <Chart
              mini
              f={{
                a: events[pos][0],
                active: events[pos][1],
                fixed: [],
                message: "",
                line: 0,
                checks: 0,
                swaps: 0,
                vars: "",
              }}
            />
            <input
              type="range"
              aria-label="Your trace"
              min={0}
              max={events.length - 1}
              value={pos}
              onChange={(e) => seek(+e.target.value)}
            />
          </>
        )}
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
