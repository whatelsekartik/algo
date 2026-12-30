import type { Experiment } from "../model";
import { useState } from "react";
import { PyodideRunError, runPython } from "../../pyodide-run.ts";
import { CROSS_LINKS, REFERENCE_PROBLEMS } from "./references";
const projects = [
  [
    "Algorithm Visualizer",
    "algorithm-visualizer/algorithm-visualizer",
    "MIT · linked for comparison, no code bundled. Try a second visualization. Compare which operations cause a frame to be drawn.",
  ],
  [
    "OpenDSA",
    "soloshun/opendsa",
    "MIT · linked for comparison, no code bundled. Try the same structure there. Check whether the same nodes or values are stored after each operation.",
  ],
  [
    "Pyodide",
    "pyodide/pyodide",
    "MPL-2.0 · in-browser Python runtime loaded from this site in a worker (pack exercises + Python runner). Run the Python practice template right inside a Pattern lab exercise.",
  ],
  [
    "Judge0",
    "judge0/judge0",
    "GPL-3.0 · separate operator-deployed service called over HTTP, not distributed with Algoground. The remote runner for C++ and Java in Core skills (Python runs locally via Pyodide). Requires an operator-configured sandbox.",
  ],
  [
    "Interview patterns",
    "dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions",
    "MIT · pattern index + per-family reference problems. The topic index informed the exercise selection and reference lists. Prompts, code and tests were written for Algoground; statements stay on LeetCode.",
  ],
];
export function Credits() {
  return (
    <footer>
      <details className="deskBox">
        <summary>Credits / Open source</summary>
        <p>
          Algoground uses CodeMirror for editing and QuickJS for local
          JavaScript runs. Explore related projects and compare their
          approaches.
        </p>
        {projects.map(([title, project, note]) => (
          <p key={project}>
            <a
              href={"https://github.com/" + project}
              target="_blank"
              rel="noreferrer"
            >
              {title} ↗
            </a>{" "}
            · {note}
          </p>
        ))}
        <p>
          <a href="https://github.com/whatelsekartik/algo/blob/main/THIRD-PARTY-NOTICES.md">
            Third-party notices and sources →
          </a>{" "}
          · <a href="#credits">Full credits &amp; open-source page →</a>
        </p>
      </details>
    </footer>
  );
}

export function CompareTools({ item }: { item: Experiment }) {
  const [copied, report] = useState("");
  const [phase, setPhase] = useState<
    "idle" | "loading" | "running" | "done" | "error"
  >("idle");
  const [output, setOutput] = useState("");
  const starter = [
    "import json",
    "def solve(data):",
    "    # " + item.description,
    "    raise NotImplementedError('Replace this line with your solution')",
    "",
    "cases = json.loads(" + JSON.stringify(JSON.stringify(item.examples)) + ")",
    "for number, case in enumerate(cases, 1):",
    "    actual = solve(case['input'])",
    "    print(number, 'got', actual, 'expected', case['expected'])",
    "    assert actual == case['expected'], number",
    "print('All examples passed')",
  ].join("\n");
  const [draft, setDraft] = useState(starter);
  const references = REFERENCE_PROBLEMS[item.category] ?? [];
  const crossLinks = CROSS_LINKS[item.category] ?? [];
  async function runHere() {
    setPhase("loading");
    setOutput("");
    try {
      const r = await runPython(draft, "", {
        onProgress: (stage) => {
          if (stage === "ready") setPhase("running");
        },
      });
      setOutput((r.stdout + r.stderr).trim() || "(no output)");
      setPhase("done");
    } catch (error) {
      const detail =
        error instanceof PyodideRunError
          ? error.stdout
            ? error.stdout + "\n" + error.message
            : error.message
          : String((error as Error)?.message || error) +
            "\n\nThe in-browser runtime could not load. Copy the starter into the hosted Pyodide console below instead.";
      setOutput(detail.slice(0, 4000));
      setPhase("error");
    }
  }
  return (
    <details className="crossCheck">
      <summary>
        Try in Python, reference problems &amp; compare visualizations
      </summary>
      <p>
        Run Python right here: the {item.examples.length} tests execute locally
        in your browser via{" "}
        <a
          className="link"
          href="https://github.com/pyodide/pyodide"
          target="_blank"
          rel="noreferrer"
        >
          Pyodide
        </a>{" "}
        (MPL-2.0, loaded from this site in a worker — code execution stays
        local). Edit <code>solve</code> below (the starter raises{" "}
        <code>NotImplementedError</code> on purpose), then run.
      </p>
      <textarea
        aria-label="Python starter (editable)"
        rows={11}
        spellCheck={false}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
      <div className="wrap">
        <button
          className="primary"
          disabled={phase === "loading" || phase === "running"}
          onClick={runHere}
        >
          {phase === "loading"
            ? "Loading Python runtime…"
            : phase === "running"
              ? "Running…"
              : "Run Python here"}
        </button>{" "}
        <button
          className="secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(draft);
              report("Copied");
            } catch {
              report("Select the code above and copy manually.");
            }
          }}
        >
          Copy Python starter
        </button>{" "}
        <small role="status">{copied}</small>
      </div>
      {output && <pre role="status">{output}</pre>}
      {references.length > 0 && (
        <>
          <p>
            <strong>Reference problems for this pattern</strong> (from the{" "}
            <a
              className="link"
              href="https://github.com/dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions"
              target="_blank"
              rel="noreferrer"
            >
              dipjul index
            </a>
            ) — read the statements on LeetCode, then solve the Algoground
            variant above:
          </p>
          <p className="crt-system">
            {references.map((r) => (
              <a
                key={r.url}
                className="crt-chip"
                href={r.url}
                target="_blank"
                rel="noreferrer noopener"
              >
                {r.name}
              </a>
            ))}
          </p>
        </>
      )}
      <p>
        Compare representations:{" "}
        {crossLinks.map((l) => (
          <span key={l.url}>
            <a className="link" href={l.url} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>{" "}
          </span>
        ))}
        <a
          className="link"
          href="https://algorithm-visualizer.org/"
          target="_blank"
          rel="noreferrer"
        >
          Algorithm Visualizer ↗
        </a>{" "}
        and{" "}
        <a
          className="link"
          href="https://opendsa.vercel.app"
          target="_blank"
          rel="noreferrer"
        >
          OpenDSA ↗
        </a>{" "}
        frame the same operations differently. Which state would you need to
        save to undo it? If the in-browser runtime cannot load, paste the
        starter into the hosted{" "}
        <a
          className="link"
          href="https://pyodide.org/en/stable/console.html"
          target="_blank"
          rel="noreferrer"
        >
          Pyodide console ↗
        </a>
        .
      </p>
    </details>
  );
}
