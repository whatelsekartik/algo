import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  PYODIDE_INDEX_URL,
  PYODIDE_VERSION,
  PyodideLoadError,
  runPython,
} from "../src/app/pyodide-run.ts";
import { hasPyodidePkg, startPyodideWorker } from "./pyodide-harness.mjs";

const root = new URL("..", import.meta.url).pathname;
const pkgDir = join(root, "node_modules", "pyodide");
const skip = hasPyodidePkg ? false : "pyodide devDependency not installed";

test(
  "pinned static runtime version matches the installed pyodide package",
  { skip },
  () => {
    const pkg = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
    assert.equal(PYODIDE_VERSION, pkg.version);
    assert.equal(PYODIDE_INDEX_URL, "/runtime/pyodide/" + pkg.version + "/");
    assert.ok(PYODIDE_INDEX_URL.endsWith("/"));
  },
);

test("without a Worker global, runPython rejects PyodideLoadError (local retry signal)", async () => {
  assert.equal(typeof globalThis.Worker, "undefined");
  await assert.rejects(runPython("print(1)"), PyodideLoadError);
});

test(
  "python.worker.ts runs pack-style Python, reports errors, feeds stdin",
  { skip, timeout: 120000 },
  async () => {
    const { post, terminate } = await startPyodideWorker();
    const run = (id, code, stdin = "") =>
      post({ id, type: "run", code, stdin });
    try {
      const starter = [
        "import json",
        "def solve(data):",
        "    return [x * 2 for x in data]",
        "cases = " +
          JSON.stringify([
            { input: [1, 2, 3], expected: [2, 4, 6] },
            { input: [], expected: [] },
          ]),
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
      const isolated = await run(40, "print('solve' in globals())");
      assert.equal(isolated.stdout, "False\n");
      const again = await run(4, "print(21 * 2, end='')");
      assert.equal(again.ok, true);
      assert.equal(again.stdout.trim(), "42");
    } finally {
      await terminate();
    }
  },
);

test(
  "load message warms the runtime; stdout is byte-capped with truncated flag",
  { skip, timeout: 120000 },
  async () => {
    const { post, terminate } = await startPyodideWorker();
    try {
      const warm = await post({ id: 10, type: "load" });
      assert.equal(warm.ok, true, JSON.stringify(warm));
      const big = await post({
        id: 11,
        type: "run",
        code: "print('x' * 200000)",
        stdin: "",
      });
      assert.equal(big.ok, true, JSON.stringify(big).slice(0, 200));
      assert.equal(big.truncated, true);
      assert.ok(
        big.stdout.length <= 65536,
        "stdout capped, got " + big.stdout.length,
      );
    } finally {
      await terminate();
    }
  },
);
