"use client";
import { useState, useEffect } from "react";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { python } from "@codemirror/lang-python";
import Source from "../studio/source";
import { PythonStatus, NativeStatus } from "../workbench";
import { execute } from "../runner";
import { runProgram } from "../evaluation";
import type { Store } from "../editor";
import list from "./list.json";
import details from "./details.json";
import { topics, record, status } from "./model";
const extensions = [undefined, python(), cpp(), java()];
const starters = [
  "function solve(a, t) {\n  // Return your answer here\n}\n",
  "def solve(a, t=None):\n    pass\n",
  '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){\n  string args;\n  while(getline(cin,args)){\n    // Parse the JSON arguments and print one JSON result\n    cout << "null\\n";\n  }\n}',
  'import java.util.*;\nclass Main {\n public static void main(String[] args){\n  Scanner in = new Scanner(System.in);\n  while(in.hasNextLine()){\n   String line = in.nextLine();\n   // Parse the JSON arguments and print one JSON result\n   System.out.println("null");\n  }\n }\n}',
];
function Timer() {
  const [end, set] = useState(0),
    [now, tick] = useState(0);
  useEffect(() => {
    if (!end) return;
    const handle = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(handle);
  }, [end]);
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  return (
    <button
      onClick={() => {
        tick(Date.now());
        set(end ? 0 : Date.now() + 1200000);
      }}
    >
      {end
        ? left
          ? Math.floor(left / 60) +
            ":" +
            String(left % 60).padStart(2, "0") +
            " · Stop"
          : "Time up · Reset"
        : "Start 20 min drill"}
    </button>
  );
}
export default function Solve({
  item,
  start,
  data,
  save,
}: Store & { start: number; item: (typeof list)[number] }) {
  const { id, title, level, group } = item;
  const { prompt, hint, solution, tests } =
    details[String(id) as keyof typeof details];
  const [name, course, lab, rule, cost] = topics[group];
  const [lang, select] = useState(0),
    [busy, setBusy] = useState(false),
    [result, report] = useState(""),
    [seen, reveal] = useState(false);
  const key = "hd" + lang + "-" + id,
    code = data[key] ?? starters[lang];
  const [input, change] = useState(JSON.stringify(tests[0].args));
  const round = [2, 26, 78];
  const timed = round.includes(id) && Number.isSafeInteger(start) && start > 0;
  const [clock, tick] = useState(() => Date.now());
  useEffect(() => {
    if (!timed) return;
    const interval = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [timed]);
  const seconds = Math.max(0, Math.ceil((start + 2700000 - clock) / 1000));
  async function run(check: boolean) {
    setBusy(true);
    report("Running…");
    try {
      if (input.length > 4000 && !check)
        throw Error("Keep custom input under 4,000 characters.");
      const args: unknown[][] = check
        ? tests.map((x) => x.args)
        : [JSON.parse(input)];
      if (args.some((a) => !Array.isArray(a) || a.length < 1 || a.length > 2))
        throw Error("Supply [a] or [a,t] as JSON.");
      let values: unknown[] = [];
      if (lang === 0) {
        for (const a of args) {
          const run = await execute(
            code + "\n;return solve(..." + JSON.stringify(a) + ");",
            a,
            0,
            true,
          );
          values.push(run.result);
        }
      } else {
        const lines = args.map((x) => JSON.stringify(x)).join("\n") + "\n";
        const program =
          lang === 1
            ? code +
              "\nimport json, sys\nfor line in sys.stdin:\n    print(json.dumps(solve(*json.loads(line))))"
            : code;
        const { stdout, stderr } = await runProgram(lang, program, lines);
        if (stderr) throw Error(stderr);
        values = stdout
          .trim()
          .split(/\r?\n/)
          .map((x) => JSON.parse(x));
        if (values.length !== args.length)
          throw Error("Print exactly one JSON result per test.");
      }
      if (!check) {
        report("Returned " + JSON.stringify(values[0]));
        return;
      }
      const ok = tests.map(
        (x, i) => JSON.stringify(x.expected) === JSON.stringify(values[i]),
      );
      const passed = ok.every(Boolean);
      for (const [k, v] of Object.entries(
        record(data, id, passed, Date.now(), seen),
      ))
        save(k, v);
      report(
        (passed ? "All cases passed" : "Try again") +
          "\n" +
          ok
            .map(
              (match, i) =>
                "Case " +
                (i + 1) +
                (match
                  ? " ✓"
                  : " · got " +
                    JSON.stringify(values[i]) +
                    " instead of " +
                    JSON.stringify(tests[i].expected)),
            )
            .join("\n"),
      );
    } catch (e) {
      report(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ag100">
      <div className="ag-tools">
        <a href="#hundred">← Top 100</a>
        <a href={"#hundred/topic/" + group}>{name}</a>
        {timed ? (
          <>
            <strong>
              {seconds
                ? Math.floor(seconds / 60) +
                  ":" +
                  String(seconds % 60).padStart(2, "0")
                : "Time up"}{" "}
              ·{" "}
              {
                round.filter(
                  (n) =>
                    Number(data["hs-" + n]) >= start &&
                    Number(data["hs-" + n]) <= start + 2700000,
                ).length
              }
              /3 passed
            </strong>
            {round.map((n) => (
              <a
                key={n}
                aria-current={n === id ? "page" : undefined}
                href={"#hundred/" + n + "/round/" + start}
              >
                #{n}
              </a>
            ))}
          </>
        ) : (
          <Timer />
        )}
        <button
          aria-pressed={!!data["hb-" + id]}
          onClick={() => save("hb-" + id, data["hb-" + id] ? "" : "yes")}
        >
          {data["hb-" + id] ? "Saved" : "Bookmark"}
        </button>
      </div>
      <div className="ag-solve">
        <section>
          <small>
            {level} · {status(data, id)}
          </small>
          <h1>
            {id}. {title}
          </h1>
          <p>{prompt}</p>
          {group === 3 && (
            <p>
              Lists use arrays in traversal order unless the prompt specifies
              links.
            </p>
          )}
          {group === 4 && (
            <p>
              Use null for empty trees, [value] for leaves and [value, left,
              right] for internal nodes.
            </p>
          )}
          <small>PUBLIC CASES · SELECT TO TRY</small>
          {tests.map((x, i) => (
            <button
              className="ag-case"
              key={i}
              onClick={() => change(JSON.stringify(x.args))}
            >
              {JSON.stringify(x.args)} → {JSON.stringify(x.expected)}
            </button>
          ))}
          <details>
            <summary>Hint</summary>
            <p>{hint}</p>
          </details>
          <details>
            <summary>Pattern cheat sheet</summary>
            <p>{rule}</p>
            <p>{cost}</p>
            <a href={"#" + lab}>Related visual lab →</a>
          </details>
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) reveal(true);
            }}
          >
            <summary>Reference solution · JavaScript</summary>
            <pre>{solution}</pre>
          </details>
          <div className="ag-tools">
            <a href={"#courses/" + course}>Course</a>
            <a href="#cheatsheets">All cheat sheets</a>
            <a href="#trace-your-code">Trace code</a>
          </div>
          <label>
            Review notes
            <textarea
              maxLength={4000}
              placeholder="What made this pattern work?"
              value={data["hn-" + id] ?? ""}
              onChange={(e) => save("hn-" + id, e.target.value)}
            />
          </label>
        </section>
        <section>
          <div className="ag-tools">
            <select
              aria-label="Programming language"
              disabled={busy}
              value={lang}
              onChange={(e) => {
                select(+e.target.value);
                report("");
              }}
            >
              {["JavaScript", "Python", "C++", "Java"].map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
            <a
              href={
                "#cheatsheets/" +
                ["javascript", "python", "cpp", "java"][lang] +
                ".md"
              }
            >
              Syntax guide ↗
            </a>
          </div>
          <p>
            {lang > 1
              ? "Compiles locally in your browser. Read one JSON argument array per line and print one JSON value per line."
              : lang
                ? "Python uses a local browser runtime. Return a JSON-compatible value."
                : "JavaScript runs locally in QuickJS. Return a JSON-compatible value."}
          </p>
          {lang === 1 ? (
            <PythonStatus />
          ) : lang > 1 ? (
            <NativeStatus key={lang} lang={lang === 2 ? 2 : 3} />
          ) : null}
          <Source
            key={key}
            value={code}
            light={data.theme === "light"}
            disabled={busy}
            language={extensions[lang]}
            onChange={(s) => {
              save(key, s);
              report("");
            }}
            height={320}
          />
          <label>
            Arguments · JSON array
            <input value={input} onChange={(e) => change(e.target.value)} />
          </label>
          <div className="ag-tools">
            <button disabled={busy} onClick={() => run(false)}>
              Run input
            </button>
            <button
              className="primary"
              disabled={busy}
              onClick={() => run(true)}
            >
              Check solution
            </button>
            {!timed && id < 100 && <a href={"#hundred/" + (id + 1)}>Next →</a>}
          </div>
          <pre role="status">{result}</pre>
          {data["hr-" + id] && (
            <p>Review on {new Date(+data["hr-" + id]).toLocaleDateString()}</p>
          )}
        </section>
      </div>
    </div>
  );
}
