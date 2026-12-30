import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (p) => readFile(new URL("../" + p, import.meta.url), "utf8");

test("credits route is wired: page branch, menu link, search entry", async () => {
  const page = await read("src/app/page.tsx");
  assert.match(page, /page === "credits"/);
  assert.match(page, /import\("\.\/credits"\)/);

  const menu = await read("src/app/site-menu.tsx");
  assert.match(menu, /\["credits", "Credits \/ Open Source"\]/);

  const index = await read("src/app/search-index.ts");
  assert.match(index, /id: "credits"/);
  assert.match(index, /Pyodide, Judge0, Algorithm Visualizer, OpenDSA/);
});

test("credits page names the five external tools with honest license handling", async () => {
  const credits = await read("src/app/credits.tsx");
  for (const repo of [
    "pyodide/pyodide",
    "judge0/judge0",
    "algorithm-visualizer/algorithm-visualizer",
    "soloshun/opendsa",
    "dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions",
  ]) {
    assert.ok(credits.includes(repo), `credits page links ${repo}`);
  }
  assert.match(credits, /MPL-2\.0/);
  assert.match(credits, /GPL-3\.0 · separate service/);
  assert.match(credits, /not distributed as part of Algoground/);
  assert.match(credits, /No code from this project is included/);
  assert.match(credits, /prompts, code and tests|Every exercise prompt/);
  // current, accurate scopes (not the older overclaims)
  assert.match(credits, /In-browser Python runtime \(local worker\)/);
  assert.match(credits, /loads from this site into a browser worker/);
  assert.match(credits, /Optional remote code execution for C\+\+ \/ Java/);
  assert.match(credits, /reference problems from the index/);
  assert.doesNotMatch(
    credits,
    /hosted console\. No Pyodide code is bundled into Algoground; the console runs separately/,
  );
  // the litmus test: own differentiators, borrowed infrastructure
  assert.match(credits, /trace schema/);
  assert.match(credits, /five renderers|Five reusable renderers/);
});

test("credits page derives renderer coverage from the real pack catalog", async () => {
  const credits = await read("src/app/credits.tsx");
  assert.match(credits, /from "\.\/studio\/packs\/index\.ts"/);
  assert.match(credits, /from "\.\/studio\/packs\/define\.ts"/);
  assert.match(credits, /packs\.length/);
  assert.match(credits, /families\.length/);
});

test("practice credits footer carries licenses and points at #credits + main notices", async () => {
  const res = await read("src/app/studio/packs/resources.tsx");
  assert.match(res, /MPL-2\.0 · in-browser Python runtime/);
  assert.match(res, /GPL-3\.0 · separate operator-deployed service/);
  assert.match(res, /href="#credits"/);
  assert.match(res, /blob\/main\/THIRD-PARTY-NOTICES\.md/);
  assert.doesNotMatch(res, /codex\/algoground-studio/);
});

test("notices record the #credits surface and arm's-length wiring", async () => {
  const notices = await read("THIRD-PARTY-NOTICES.md");
  assert.match(notices, /Credits \/ Open Source` page at `#credits`/);
  assert.match(notices, /`\/api\/execute`/);
  assert.match(notices, /not distributed with Algoground/);
  assert.match(
    notices,
    /pinned Pyodide \*\*314\.0\.8\*\* build.*runtime\/pyodide\/314\.0\.8\//,
  );
  assert.match(notices, /docker-compose quickstart/);
  // exactly one credits surface bullet (no duplicated appends)
  assert.equal(notices.split("User-facing surface:").length - 1, 1);
});

test("python is genuinely wired: pyodide worker, local evaluation, pack UI", async () => {
  const runner = await read("src/app/pyodide-run.ts");
  assert.match(runner, /PYODIDE_VERSION/);
  assert.match(runner, /from "\.\/python-runtime\.ts"/);
  assert.match(runner, /new Worker\(/);
  assert.match(runner, /PyodideLoadError/);
  assert.match(runner, /PyodideRunError/);

  const worker = await read("src/app/python.worker.ts");
  assert.match(worker, /from "\.\/python-runtime\.ts"/);
  assert.match(await read("src/app/python-runtime.ts"), /314\.0\.8/);
  const evaluation = await read("src/app/evaluation.ts");
  assert.match(evaluation, /executePython\(source, stdin\)/);
  assert.doesNotMatch(evaluation, /instanceof PyodideLoadError/);

  const res = await read("src/app/studio/packs/resources.tsx");
  assert.match(res, /runPython\(draft/);
  assert.match(res, /REFERENCE_PROBLEMS\[item\.category\]/);
  const refs = await read("src/app/studio/packs/references.ts");
  assert.match(refs, /leetcode\.com\/problems\//);
});
