"use client";
import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { ReadingBanner } from "./reading";
import { packs } from "./studio/packs/index.ts";
import { families, views, type View } from "./studio/packs/define.ts";

type Tool = {
  name: string;
  repo: string;
  live?: string;
  license: string;
  licenseClass: string;
  role: string;
  how: string;
};

const TOOLS: Tool[] = [
  {
    name: "Pyodide",
    repo: "https://github.com/pyodide/pyodide",
    live: "https://pyodide.org/en/stable/console.html",
    license: "MPL-2.0",
    licenseClass: "mpl",
    role: "In-browser Python runtime (hosted console)",
    how: "Every pattern-pack exercise offers a copyable Python starter + tests that opens in the hosted Pyodide console. No Pyodide code is bundled into Algoground; the console runs separately in the learner's browser and does not send results back.",
  },
  {
    name: "Judge0",
    repo: "https://github.com/judge0/judge0",
    live: "https://judge0.com",
    license: "GPL-3.0 · separate service",
    licenseClass: "gpl",
    role: "Remote code execution for Python / C++ / Java",
    how: "Algoground's non-JavaScript runner calls an operator-deployed Judge0 CE service over HTTP (/api/execute, JUDGE0_URL). Judge0's GPL code runs on the operator's infrastructure at arm's length — it is not distributed as part of Algoground. Without it, editing/export still work and Run explains the missing service.",
  },
  {
    name: "Algorithm Visualizer",
    repo: "https://github.com/algorithm-visualizer/algorithm-visualizer",
    live: "https://algorithm-visualizer.org/",
    license: "MIT",
    licenseClass: "mit",
    role: "Comparison visualizer (linked, not bundled)",
    how: "Pack exercises link here so learners can compare how the same operation is framed elsewhere, and ask what state a trace must save to support undo. No code from this project is included in Algoground.",
  },
  {
    name: "OpenDSA",
    repo: "https://github.com/soloshun/opendsa",
    live: "https://opendsa.vercel.app",
    license: "MIT",
    licenseClass: "mit",
    role: "Comparison textbook/visualisations (linked, not bundled)",
    how: "Linked from pack exercises as a second opinion on data-structure representation. No code or content from this project is included in Algoground.",
  },
  {
    name: "Grokking the Coding Interview Patterns (dipjul index)",
    repo: "https://github.com/dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions",
    license: "MIT · index only",
    licenseClass: "mit",
    role: "Pattern curriculum index",
    how: "The 28-pattern topic index informed which exercise families Algoground covers (all 28, plus Prefix sums and Queue). Every exercise prompt, input, expected result and implementation in the packs is original Algoground writing — no problem statements or solutions were copied. See THIRD-PARTY-NOTICES.md.",
  },
];

const RENDERER_BLURBS: Record<View, string> = {
  strip:
    "Cells with pointers, a sliding range bar and index tags — the workhorse for sequence problems.",
  buffer:
    "A linear container (stack, queue, heap, deque) plus its auxiliary map/stack — order-restoration problems.",
  chain:
    "Boxes with animated links — singly-linked traversal, reversal and cycle detection.",
  canvas:
    "Nodes, edges, grids and trees on one canvas — BFS/DFS, islands, unions, tries-as-graphs.",
  recursion:
    "Call tree beside the memo/DP table — subsets, backtracking and knapsack-style DP (the 3D view plugs in here).",
};

export default function CreditsPage() {
  const coverage = useMemo(() => {
    return (Object.keys(views) as View[]).map((view) => {
      const inView = packs.filter((p) => p.view === view);
      const byFamily = new Map<string, { count: number; example: string }>();
      for (const p of inView) {
        const cur = byFamily.get(p.category);
        if (cur) cur.count++;
        else byFamily.set(p.category, { count: 1, example: p.id });
      }
      return {
        view,
        label: views[view],
        blurb: RENDERER_BLURBS[view],
        count: inView.length,
        families: [...byFamily.entries()]
          .map(([name, v]) => ({ name, ...v }))
          .sort((a, b) => a.name.localeCompare(b.name)),
      };
    });
  }, []);
  const familyCount = families.length;

  return (
    <div className="workspace prep-page">
      <div className="crumb">Credits / Open Source</div>
      <ReadingBanner kind="credits" title="Credits & open source" />
      <div className="graph-intro">
        <div>
          <small>OPEN SOURCE · ATTRIBUTION · WHAT WE BUILT VS BORROWED</small>
          <p>
            Algoground borrows <strong>boring infrastructure openly</strong> and
            builds its differentiators itself. The litmus test: if you removed
            every third-party piece below, the trace engine, the five pattern
            renderers, the 187 original exercises, the predict locks, the
            brute-vs-optimal arena and the vendored-library readers would
            still be Algoground. Licenses are kept and linked everywhere —
            rebranding someone else&rsquo;s visualizer without credit would be both
            infringement and pointless: students would (rightly) go to the
            original.
          </p>
        </div>
      </div>

      <h2 className="vendor-category">External tools we use or link</h2>
      <p className="help">
        Nothing below is vendored into <code>public/</code> except where the{" "}
        <a href="#library">Reference Library</a> says so. GPL/MPL components run
        as separate services or hosted pages (arm&apos;s-length use); MIT
        projects are linked for comparison with full attribution.
      </p>
      <ul className="prep-grid library-grid">
        {TOOLS.map((t) => (
          <li key={t.repo}>
            <a href={t.repo} target="_blank" rel="noreferrer noopener">
              <span>
                {t.name}{" "}
                <span className={"license-pill " + t.licenseClass}>{t.license}</span>
              </span>
              <small>
                <strong>{t.role}</strong> — {t.how}
              </small>
              <small>
                {t.repo.replace("https://github.com/", "")} ↗
                {t.live ? " · live site ↗" : ""}
              </small>
            </a>
          </li>
        ))}
      </ul>
      <p className="help">
        Editor/runtime neighbours already in the bundle: CodeMirror (MIT) and
        QuickJS (MIT) for local JavaScript. Full license texts and the vendored
        collections (TheAlgorithms, trekhleb, cp-algorithms, NeetCode, doocs…)
        are recorded in <code>THIRD-PARTY-NOTICES.md</code> and browsable at{" "}
        <a href="#library">Reference Library</a>.
      </p>

      <h2 className="vendor-category">
        Five reusable renderers, {packs.length} original packs{" "}
        <small>
          covering all 28 dipjul pattern families, plus Prefix sums &amp; Queue (
          {familyCount} families)
        </small>
      </h2>
      <p className="help">
        Instead of 187 bespoke visualisers, Algoground has five renderers over
        one trace schema. Each pack is a small original module — reference
        TypeScript emitting trace hooks, example inputs with expected results,
        and a pitfall — generated to the same contract, then gated before merge
        by <code>tests/packs.mjs</code>: every pack runs in the QuickJS sandbox
        against all its examples and every emitted frame is schema-validated
        (the same <code>validateReplay</code> gate used for learner code).
        Chips open a representative exercise in the studio.
      </p>
      {coverage.map((c) => (
        <div className="prep-track-section" key={c.view}>
          <h3 className="prep-track-title">
            {c.label} <small>· {c.count} packs · view <code>{c.view}</code></small>
          </h3>
          <p className="help">{c.blurb}</p>
          <p className="crt-system">
            {c.families.map((f) => (
              <a
                key={f.name}
                className="crt-chip"
                href={"#studio/" + f.example}
                title={`${f.count} packs — open an example`}
              >
                {f.name} ({f.count})
              </a>
            ))}
          </p>
        </div>
      ))}

      <h2 className="vendor-category">What Algoground built itself</h2>
      <ul className="prep-days">
        <li>
          <a href="#algorithms">
            <span className="prep-day">Trace</span>
            <span>Step-trace schema + player: checkpoints, reverse scrubbing, variable inspection, predict-the-next-operation locks</span>
          </a>
        </li>
        <li>
          <a href="#arena">
            <span className="prep-day">Race</span>
            <span>Pattern Arena — brute-force vs optimal races with Break-&amp;-Fix buggy variants</span>
          </a>
        </li>
        <li>
          <a href="#crt">
            <span className="prep-day">CRT</span>
            <span>Chinese Remainder Theorem merge visualiser, embedded in the cp-algorithms article</span>
          </a>
        </li>
        <li>
          <a href="#practice/patterns">
            <span className="prep-day">Packs</span>
            <span>187 original pattern exercises with hand-checked examples and pitfall notes</span>
          </a>
        </li>
        <li>
          <a href="#library">
            <span className="prep-day">Library</span>
            <span>Vendored reference readers with per-collection license handling (GPL/CC-BY-SA isolated)</span>
          </a>
        </li>
      </ul>
      <p className="help">
        Spotted a missing credit or a license problem? The notices file is the
        source of truth — <code>THIRD-PARTY-NOTICES.md</code>. If removing the
        borrowed pieces above would leave nothing but a reskin, we&apos;ve
        failed our own litmus test; the point of this page is that it
        wouldn&rsquo;t.
      </p>
    </div>
  );
}
