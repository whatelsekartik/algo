import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import test from "node:test";
import {
  PYODIDE_INDEX_URL,
  PYODIDE_VERSION,
  pyodideWorkerSource,
} from "../src/app/pyodide-run.ts";

const root = new URL("..", import.meta.url).pathname;
const pkgDir = join(root, "node_modules", "pyodide");
const hasPkg = existsSync(join(pkgDir, "pyodide.mjs"));
const skip = hasPkg ? false : "pyodide devDependency not installed";

test("pinned CDN version matches the installed pyodide package", { skip }, () => {
  const pkg = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  assert.equal(PYODIDE_VERSION, pkg.version);
  assert.match(PYODIDE_INDEX_URL, /cdn\.jsdelivr\.net\/npm\/pyodide@/);
  assert.ok(PYODIDE_INDEX_URL.endsWith("/"));
});

// Execute the exact worker source shipped to browsers, under Node
// worker_threads with the local npm package swapped in for the CDN URL.
test("worker source runs pack-style Python, reports errors, feeds stdin", { skip, timeout: 120000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), "ag-pyodide-"));
  const indexURL = pkgDir.endsWith("/") ? pkgDir : pkgDir + "/";
  writeFileSync(join(dir, "source.mjs"), pyodideWorkerSource(indexURL));
  writeFileSync(
    join(dir, "wrapper.mjs"),
    [
      'import { parentPort } from "node:worker_threads";',
      "globalThis.self = globalThis;",
      "globalThis.postMessage = (m) => parentPort.postMessage(m);",
      'parentPort.on("message", (data) => { globalThis.onmessage({ data }); });',
      `await import(${JSON.stringify(new URL(`file://${join(dir, "source.mjs")}`).href)});`,
      "",
    ].join("\n"),
  );
  const worker = new Worker(join(dir, "wrapper.mjs"), { type: "module" });
  const waiters = new Map();
  worker.on("message", (m) => {
    if (m.progress || waiters.has(m.id) === false) return;
    const w = waiters.get(m.id);
    waiters.delete(m.id);
    w(m);
  });
  const run = (id, code, stdin = "") =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), 90000);
      waiters.set(id, (m) => {
        clearTimeout(timer);
        resolve(m);
      });
      worker.postMessage({ id, code, stdin });
    });
  try {
    const starter = [
      "import json",
      "def solve(data):",
      "    return [x * 2 for x in data]",
      "cases = " + JSON.stringify([{ input: [1, 2, 3], expected: [2, 4, 6] }, { input: [], expected: [] }]),
      "for number, case in enumerate(cases, 1):",
      "    actual = solve(case['input'])",
      "    print(number, 'got', actual, 'expected', case['expected'])",
      "    assert actual == case['expected'], number",
      "print('All examples passed')",
    ].join("\n");
    const ok = await run(1, starter);
    assert.equal(ok.ok, true, JSON.stringify(ok));
    assert.match(ok.stdout, /1 got \[2, 4, 6\] expected \[2, 4, 6\]/);
    assert.match(ok.stdout, /All examples passed/);

    const bad = await run(2, "raise ValueError('boom')");
    assert.equal(bad.ok, false);
    assert.equal(bad.stage, "run");
    assert.match(bad.error, /ValueError: boom/);

    const stdinRun = await run(3, "print(input())", "hello stdin\n");
    assert.equal(stdinRun.ok, true, JSON.stringify(stdinRun));
    assert.equal(stdinRun.stdout, "hello stdin\n");

    // serialized queue: a second run after load still works
    const again = await run(4, "print(21 * 2)");
    assert.equal(again.ok, true);
    assert.equal(again.stdout, "42\n");
  } finally {
    await worker.terminate();
    rmSync(dir, { recursive: true, force: true });
  }
});
