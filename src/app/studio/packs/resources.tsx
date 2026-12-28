import type { Experiment } from "../model";
import { useState } from "react";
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
    "MPL-2.0 · hosted console linked from pack exercises, no code bundled. Use the Python practice template inside a Pattern lab exercise in the separate browser console.",
  ],
  [
    "Judge0",
    "judge0/judge0",
    "GPL-3.0 · separate operator-deployed service called over HTTP, not distributed with Algoground. The optional remote runner for Python, C++ and Java in Core skills. Requires an operator-configured sandbox.",
  ],
  [
    "Interview patterns",
    "dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions",
    "MIT · pattern index only. The topic index informed the exercise selection. Prompts, code and tests were written for Algoground.",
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
  const script = [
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
  return (
    <details className="crossCheck">
      <summary>Try in Python or compare visualizations</summary>
      <p>
        Copy the starter and its {item.examples.length} tests into the{" "}
        <a
          className="link"
          href="https://pyodide.org/en/stable/console.html"
          target="_blank"
          rel="noreferrer"
        >
          Pyodide console ↗
        </a>
        . Replace the exception with your solution. This separate console does
        not send results back to Algoground.
      </p>
      <pre>{script}</pre>
      <button
        className="secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(script);
            report("Copied");
          } catch {
            report("Select the code above and copy manually.");
          }
        }}
      >
        Copy Python starter
      </button>{" "}
      <small role="status">{copied}</small>
      <p>
        Compare the way{" "}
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
          href="https://github.com/soloshun/opendsa"
          target="_blank"
          rel="noreferrer"
        >
          OpenDSA ↗
        </a>{" "}
        represent a similar operation. Which state would you need to save to
        undo it?
      </p>
    </details>
  );
}
