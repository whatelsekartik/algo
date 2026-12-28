import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import test from "node:test";
import {
  buildJavaScriptHarness,
  buildPythonTraceScript,
  framesToRun,
  OWN_TRACE_FRAME_CAP,
  parsePythonTraceOutput,
  runToFrames,
} from "../src/app/own-trace.ts";
import { pyodideWorkerSource } from "../src/app/pyodide-run.ts";
import { timeline, validateSteps } from "../src/app/studio/events.ts";

const root = new URL("..", import.meta.url).pathname;
const pkgDir = join(root, "node_modules", "pyodide");
const hasPkg = existsSync(join(pkgDir, "pyodide.mjs"));
const skipPy = hasPkg ? false : "pyodide devDependency not installed";

const PY_CODE = `def solve(data):
    nums = data["nums"]
    target = data["target"]
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`;

const JS_CODE = `function solve(data) {
  const nums = data.nums;
  const target = data.target;
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`;

async function withPyodide(run) {
  const dir = mkdtempSync(join(tmpdir(), "ag-owntrace-"));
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
    if (m.progress || !waiters.has(m.id)) return;
    const w = waiters.get(m.id);
    waiters.delete(m.id);
    w(m);
  });
  const exec = (id, code) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), 90000);
      waiters.set(id, (m) => {
        clearTimeout(timer);
        resolve(m);
      });
      worker.postMessage({ id, code, stdin: "" });
    });
  try {
    await run(exec);
  } finally {
    await worker.terminate();
    rmSync(dir, { recursive: true, force: true });
  }
}

test("python settrace: frames, result and adapter events for solve(data)", { skip: skipPy, timeout: 120000 }, async () => {
  await withPyodide(async (exec) => {
    const input = JSON.stringify({ nums: [2, 7, 11, 15], target: 9 });
    const reply = await exec(1, buildPythonTraceScript(PY_CODE, input));
    assert.equal(reply.ok, true, JSON.stringify(reply).slice(0, 400));
    const parsed = parsePythonTraceOutput(reply.stdout);
    assert.equal(parsed.error, null);
    assert.deepEqual(parsed.result, [0, 1]);
    assert.ok(parsed.frames.length >= 8, parsed.frames.length);
    assert.ok(parsed.frames.some((f) => f.fn === "solve"));
    assert.ok(parsed.frames.some((f) => f.vars.need === 2));
    const lineCount = PY_CODE.split("\n").length;
    assert.ok(parsed.frames.every((f) => f.line >= 1 && f.line <= lineCount));

    const run = framesToRun(parsed.frames, lineCount, parsed.result, parsed.log);
    assert.equal(run.events.length, parsed.frames.length);
    assert.ok(run.events.some((e) => e.patch.values.join() === "2,7,11,15"));
    assert.ok(
      run.events.some(
        (e) => e.patch.vars.need === 2 && e.patch.active.includes(1),
      ),
    );
    const track = timeline(run.events);
    assert.equal(track.at(run.events.length).event.line >= 1, true);
  });
});

test("python settrace: step cap stops an infinite loop", { skip: skipPy, timeout: 120000 }, async () => {
  await withPyodide(async (exec) => {
    const reply = await exec(
      1,
      buildPythonTraceScript("while True:\n    pass\n", "null"),
    );
    assert.equal(reply.ok, true, JSON.stringify(reply).slice(0, 400));
    const parsed = parsePythonTraceOutput(reply.stdout);
    assert.match(parsed.error, /Step limit/);
    assert.ok(parsed.frames.length <= OWN_TRACE_FRAME_CAP);
    assert.ok(parsed.frames.length >= 100);
  });
});

function executeHarness(harness) {
  const events = [];
  const emit = (values, ...rest) => {
    let options = {};
    if (rest.length && typeof rest[0] === "object" && rest[0] !== null) {
      options = rest.shift();
    }
    events.push({
      type: options.type || "visit",
      message: options.message || "",
      line: options.line || 0,
      source: options.line || 0,
      patch: {
        values,
        active: rest,
        vars: options.vars || {},
        fixed: options.fixed || [],
      },
    });
  };
  const fn = new Function(
    "emit",
    "trace",
    "let truncated = false;\n" + harness,
  );
  const result = fn(emit, () => {});
  return { events, result };
}

test("javascript instrumentation: snapshots, result and adapter events", () => {
  const harness = buildJavaScriptHarness(JS_CODE, {
    nums: [2, 7, 11, 15],
    target: 9,
  });
  const { events, result } = executeHarness(harness);
  assert.deepEqual(result, [0, 1]);
  assert.ok(events.length >= 6, events.length);
  const lineCount = JS_CODE.split("\n").length;
  const run = framesToRun(
    runToFrames({ events, log: "", result, truncated: false }),
    lineCount,
    result,
    "",
  );
  assert.ok(run.events.some((e) => e.patch.vars.need === 2));
  assert.ok(run.events.some((e) => e.patch.values.join() === "2,7,11,15"));
  assert.ok(
    run.events.some(
      (e) => e.patch.vars.need === 2 && e.patch.active.includes(1),
    ),
  );
  assert.ok(run.events.every((e) => e.line >= 1 && e.line <= lineCount));
});

test("javascript instrumentation: if/else semantics survive probing", () => {
  const code = `function solve(data) {
  let x = 0;
  if (data.flag) x = 1; else x = 2;
  return x;
}`;
  const { result } = executeHarness(
    buildJavaScriptHarness(code, { flag: false }),
  );
  assert.equal(result, 2);
  const other = executeHarness(buildJavaScriptHarness(code, { flag: true }));
  assert.equal(other.result, 1);
});

test("javascript instrumentation: located syntax errors", () => {
  assert.throws(
    () => buildJavaScriptHarness("function solve( {\n", {}),
    /Syntax error at line \d+, column \d+:/,
  );
});

test("adapter sanitizes hostile snapshots into valid Steps", () => {
  const run = framesToRun(
    [
      {
        line: 99,
        fn: "f",
        vars: {
          a: [1, { x: 1 }, [1, 2], "s".repeat(400)],
          b: NaN,
          c: { deep: { x: 1 } },
          next: [999],
          i: 50,
        },
      },
    ],
    5,
    null,
    "",
  );
  const [ev] = run.events;
  assert.equal(ev.line, 5); // clamped to source
  assert.deepEqual(ev.patch.values, [1, '{"x":1}', "[2 items]", "s".repeat(300)]);
  assert.deepEqual(ev.patch.active, []);
  assert.equal(ev.patch.vars.b, null);
  assert.doesNotThrow(() => validateSteps(run.events));
});

test("own-trace route is wired: page, menu, search, python+js engines", async () => {
  const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
  assert.match(read("src/app/page.tsx"), /page === "trace-your-code"/);
  assert.match(read("src/app/site-menu.tsx"), /\["trace-your-code", "Trace Your Code"\]/);
  assert.match(read("src/app/search-index.ts"), /id: "trace-your-code"/);
  const lab = read("src/app/own-trace-lab.tsx");
  assert.match(lab, /buildPythonTraceScript\(forCode, forInput\)/);
  assert.match(lab, /buildJavaScriptHarness\(forCode, data\)/);
  assert.match(lab, /<Player/);
  const core = read("src/app/own-trace.ts");
  assert.match(core, /sys\.settrace/);
  assert.match(core, /from "acorn"/);
  assert.match(core, /validateSteps\(steps\)/);
});
