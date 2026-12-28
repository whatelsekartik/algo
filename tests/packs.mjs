import { test } from "node:test";
import assert from "node:assert/strict";
import variant from "@jitl/quickjs-singlefile-cjs-release-sync";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import { executionBudget } from "../src/app/studio/budget.ts";
import { experiments, experiment } from "../src/app/studio/registry.ts";
import { parseInput } from "../src/app/studio/model.ts";
import {
  timeline,
  initial,
  advance,
  validateSteps,
} from "../src/app/studio/events.ts";
import { sandboxSource, readRun } from "../src/app/studio/sandbox.ts";
const vm = await newQuickJSWASMModuleFromVariant(variant);
const execute = (source, input, target = 0) =>
  readRun(
    vm.evalCode(sandboxSource(source, input, target), {
      memoryLimitBytes: 12 * 1024 * 1024,
      maxStackSizeBytes: 256 * 1024,
      shouldInterrupt: executionBudget(),
    }),
  );
import { packs } from "../src/app/studio/packs/index.ts";
import { families, views } from "../src/app/studio/packs/define.ts";
import { validateReplay } from "../src/app/studio/packs/validate.ts";
test("Topics, renderers and identifiers are complete and unambiguous", () => {
  assert.deepEqual(new Set(packs.map((x) => x.category)), new Set(families));
  assert.deepEqual(
    new Set(packs.map((x) => x.view)),
    new Set(Object.keys(views)),
  );
  const all = [...experiments, ...packs];
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
});
for (const item of packs)
  test(item.id + " · replay gate", () => {
    assert.equal(experiment(item.id), item);
    assert.ok(item.examples.length >= 3 && item.examples.length <= 5);
    assert.equal(
      new Set(item.examples.map((e) => JSON.stringify(e.input))).size,
      item.examples.length,
    );
    for (const { input, expected } of item.examples) {
      const value = parseInput(item, JSON.stringify(input));
      const run = execute(item.code, value);
      assert.deepEqual(run.result, expected);
      assert.ok(run.events.length && !run.truncated);
      validateReplay(run, item.code);
      assert.deepEqual(run, execute(item.code, value));
      const track = timeline(run.events, 5),
        states = [initial];
      for (const event of run.events) {
        assert.ok(event.line > 0 && event.line <= item.pseudocode.length);
        assert.ok(
          item.code.split("\n")[event.source - 1]?.includes("trace("),
          item.id + " line " + event.source,
        );
        states.push(advance(states.at(-1), event));
      }
      for (let i = states.length - 1; i >= 0; i--)
        assert.deepEqual(track.at(i), states[i]);
    }
  });
function check(name, input, want) {
  const p = experiment("p-" + name);
  const result = execute(p.code, parseInput(p, JSON.stringify(input)));
  validateReplay(result, p.code);
  assert.deepEqual(result.result, want, JSON.stringify({ name, input }));
}
test("Seeded independent oracles across five renderers", () => {
  let seed = 91;
  const random = (n) => {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  };
  for (let iteration = 0; iteration < 50; iteration++) {
    const a = Array.from({ length: random(10) }, () => 1 + random(7)),
      k = 1 + random(6),
      t = random(12);
    check("kth-smallest", { a, k }, a.toSorted((a, b) => a - b)[k - 1] ?? null);
    check(
      "queue-max",
      { a, k },
      a.slice(k - 1).map((_, i) => Math.max(...a.slice(i, i + k))),
    );
    check("reverse", { a }, a.toReversed());
    check(
      "weave",
      { a },
      a.map((_, i) => a[i % 2 ? a.length - 1 - (i >> 1) : i >> 1]),
    );
    check(
      "rotate",
      { a, k },
      a.map((_, i) => a[(a.length + i - (k % a.length)) % a.length]),
    );
    check(
      "levels",
      { a },
      Array.from(
        { length: Math.floor(Math.log2(a.length || 1)) + Number(!!a.length) },
        (_, d) => a.slice(2 ** d - 1, 2 ** (d + 1) - 1),
      ),
    );
    const sum = (xs) => xs.reduce((a, b) => a + b, 0);
    const ranges = a.flatMap((_, i) =>
      a.slice(i).map((_, j) => sum(a.slice(i, i + j + 1))),
    );
    check("prefix", { a, t }, ranges.filter((x) => x === t).length);
    const subsets = Array.from({ length: 2 ** a.length }, (_, mask) =>
      sum(a.filter((_, i) => (mask >> i) & 1)),
    );
    check("ways", { a, t }, subsets.filter((x) => x === t).length);
  }
});
test("Invalid inputs, malformed frames and truncated runs fail closed", () => {
  const item = experiment("p-pair");
  for (const input of [
    { a: [8, 1], t: 9 },
    { a: [], t: 1, extra: 1 },
    { a: [false], t: 2 },
  ])
    assert.throws(() => parseInput(item, JSON.stringify(input)));
  const frame = {
    type: "read",
    message: "Check",
    source: 1,
    line: 1,
    patch: {},
  };
  assert.throws(() => validateSteps([{ ...frame, other: true }]));
  assert.throws(() => validateSteps([{ ...frame, patch: { active: [-1] } }]));
  assert.throws(() =>
    validateReplay(
      { events: [{ ...frame, patch: { active: [1] } }] },
      "solve()",
    ),
  );
  assert.throws(() => validateReplay({ events: [], truncated: true }, ""));
});
