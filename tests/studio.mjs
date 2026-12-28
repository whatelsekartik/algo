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
  dependencies,
} from "../src/app/studio/events.ts";
import { sandboxSource, readRun } from "../src/app/studio/sandbox.ts";
import { program } from "../src/app/programs.ts";
import { course, sample } from "../src/app/course.ts";
import { evaluate } from "../src/app/evaluation.ts";
const vm = await newQuickJSWASMModuleFromVariant(variant);
const execute = (source, input, target = 0) =>
  readRun(
    vm.evalCode(sandboxSource(source, input, target), {
      memoryLimitBytes: 12 * 1024 * 1024,
      maxStackSizeBytes: 256 * 1024,
      shouldInterrupt: executionBudget(),
    }),
  );
for (const item of experiments)
  test(item.id + " · QuickJS reference and deterministic seek", () => {
    assert.ok(item.examples.length >= 2);
    assert.equal(experiment(item.id), item);
    assert.ok(
      item.pitfall &&
        item.task &&
        item.mechanics &&
        item.description &&
        item.complexity.time &&
        item.complexity.space,
    );
    for (const { input, expected } of item.examples) {
      const data = parseInput(item, JSON.stringify(input));
      const run = execute(item.code, data);
      assert.deepEqual(run.result, expected);
      assert.ok(run.events.length > 0 && !run.truncated);
      assert.deepEqual(run, execute(item.code, data));
      const t = timeline(run.events, 5),
        states = [initial];
      for (const event of run.events) {
        assert.ok(
          event.source &&
            item.code.split("\n")[event.source - 1].includes("trace("),
          event.source + " " + item.code.split("\n")[event.source - 1],
        );
        assert.ok(event.line <= item.pseudocode.length);
        const s = advance(states.at(-1), event);
        if (event.cell)
          for (const dep of event.cell.deps)
            assert.ok(states.at(-1).cells.has(dep.join()));
        states.push(s);
      }
      for (let i = states.length - 1; i >= 0; i--)
        assert.deepEqual(t.at(i), states[i]);
    }
  });
test("trace bounds, malformed patches, VM deadline, user source and output-only runs", () => {
  assert.throws(() =>
    validateSteps([
      { type: "x", line: 1, source: 2, message: "x", patch: { values: [{}] } },
    ]),
  );
  assert.throws(() => execute("function solve(){while(true){}}", []));
  assert.equal(execute("function solve(){return 17}", []).events.length, 0);
  const r = execute(
    "function solve(a){\na[0]=10;emit(a,0);a[0]=20;emit(a,0);return a}",
    [3],
  );
  assert.deepEqual(
    r.events.map((e) => e.patch.values[0]),
    [10, 20],
  );
  assert.equal(r.events[0].source, 2);
  assert.equal(
    execute("function solve(){for(let i=0;i<1800;i++)emit([i],0)}", [])
      .truncated,
    true,
  );
  assert.ok(dependencies(initial, "0,0").size === 0);
});
for (const { id } of course)
  test(id + " · actual QuickJS hooks", () => {
    const input = sample(id),
      source = program(id, 0, ...input);
    const r = execute(source, ...input);
    assert.ok(evaluate(id, input, r.result).ok);
    assert.ok(r.events.length);
    for (const e of r.events)
      assert.ok(source.split("\n")[e.source - 1]?.includes("emit("));
  });
test("search variants, disconnected graphs, cycles, invalid edits and dependencies", () => {
  const run = (id, v) => execute(experiment(id).code, v).result;
  for (const id of ["jump", "interpolation", "exponential", "ternary"]) {
    const item = experiment(id);
    assert.throws(() => parseInput(item, '{"a":[3,1],"t":1}'));
    for (const a of [
      [],
      [-4],
      [0, 0, 0, 0],
      [-8, -3, 1, 1, 2, 3, 7],
      Array.from({ length: 50 }, (_, i) => i * 2 - 35),
    ])
      for (const t of [-45, -4, -3, 0, 1, 2, 7, 63, 99]) {
        const i = run(id, { a, t });
        if (a.includes(t)) assert.equal(a[i], t);
        else assert.equal(i, -1);
      }
  }
  const graph = experiment("dijkstra").examples[0].input;
  assert.throws(() =>
    parseInput(
      experiment("bfs"),
      JSON.stringify({ ...graph, edges: [[2, 10, 5]] }),
    ),
  );
  assert.throws(() => run("dijkstra", { ...graph, edges: [[1, 2, -4]] }));
  assert.equal(
    run("bellman", {
      ...graph,
      directed: true,
      edges: [
        [1, 2, -3],
        [2, 1, -4],
        [0, 5, 3],
      ],
    }),
    3,
  );
  for (let seed = 1; seed <= 12; seed++) {
    const edges = graph.edges
      .filter((_, i) => (i + seed) % 4 !== 0)
      .map(([a, b, w]) => [a, b, (w * seed) % 9]);
    const g = { ...graph, edges };
    const d = run("floyd", g);
    assert.equal(run("dijkstra", g), d[0][5] === "∞" ? null : d[0][5]);
    assert.equal(run("dijkstra", g), run("bellman", g));
    assert.equal(run("prim", g), run("kruskal", g));
    assert.equal(
      run("tarjan", { ...g, directed: true }),
      run("kosaraju", { ...g, directed: true }),
    );
  }
  const coins = experiment("coins"),
    r = execute(coins.code, coins.examples[0].input);
  assert.deepEqual(
    [...dependencies(timeline(r.events).at(999), "0,6")].sort(),
    ["0,0", "0,1", "0,2", "0,3", "0,4", "0,5"],
  );
});
test("AVL ordering, final balance and persistent versions", () => {
  for (const insert of [
    [30, 20, 10],
    [1, 2, 3],
    [10, 20, 15],
    [30, 10, 20],
    [8, 3, 1, 6, 4, 10, 9, 11, 8],
  ]) {
    for (const remove of [null, ...insert]) {
      const r = execute(experiment("avl").code, { insert, remove, search: 7 });
      assert.deepEqual(
        r.result,
        [...new Set(insert)].sort((a, b) => a - b).filter((v) => v !== remove),
      );
      const s = timeline(r.events).at(999);
      assert.ok(s.labels.every((t) => Math.abs(+t.split(" ")[1]) <= 1));
    }
  }
  const p = execute(experiment("persistent").code, {
    a: [2, 5, 4, 1],
    index: 2,
    value: 0,
  });
  assert.deepEqual(p.result, [12, 8]);
  const last = timeline(p.events).at(999);
  assert.equal(last.visited.length, 3);
});
test("registry and example contracts", () => {
  assert.equal(experiments.length, new Set(experiments.map((x) => x.id)).size);
  for (const item of experiments) {
    assert.ok(item.examples.length >= 2);
    for (const link of [...item.prerequisites, ...item.related])
      if (link.startsWith("#studio/"))
        assert.ok(experiment(link.split("/")[1]), link);
  }
});

test("language workbench runs each synchronous JavaScript example inside QuickJS", async () => {
  const { languageTopics } = await import("../src/app/language-content.ts");
  const { focusLessons } = await import("../src/app/language-focus-content.ts");
  const scripts = [
    ...languageTopics.map((t) => ({ ...t, code: t.code.JavaScript })),
    ...focusLessons.JavaScript.filter((t) => t.id !== "async"),
  ];
  for (const script of scripts) {
    const result = readRun(
      vm.evalCode(sandboxSource(script.code, [], 0, true), {
        memoryLimitBytes: 12 * 1024 * 1024,
        maxStackSizeBytes: 256 * 1024,
        shouldInterrupt: executionBudget(),
      }),
    );
    assert.equal(result.log.trim(), script.output, script.title);
  }
});

test("reconstruction witnesses, disjoint sets and hash windows agree with independent checks", () => {
  const run = (id, input) => execute(experiment(id).code, input);
  const subsequences = (s) =>
    [...s].reduce((a, c) => [...a, ...a.map((t) => t + c)], [""]);
  for (const a of ["", "AA", "ABC", "BACB"])
    for (const b of ["A", "CAB", "CC", ""]) {
      const { result } = run("align", { a, b });
      const right = new Set(subsequences(b));
      const common = subsequences(a).filter((t) => right.has(t));
      assert.ok(common.includes(result));
      assert.equal(result.length, Math.max(...common.map((s) => s.length)));
    }
  const items = [
    [2, 4],
    [1, 4],
    [3, 7],
    [2, 4],
    [5, 9],
  ];
  for (let capacity = 0; capacity <= 12; capacity++) {
    let best = 0;
    for (let mask = 0; mask < 2 ** items.length; mask++) {
      let value = 0,
        weight = 0;
      items.forEach(([w, v], i) => {
        if (mask & (1 << i)) {
          value += v;
          weight += w;
        }
      });
      if (weight <= capacity) best = Math.max(best, value);
    }
    const r = run("pack", { items, capacity });
    assert.equal(r.result, best);
    const selected = r.events.at(-1).patch.vars.picked;
    assert.equal(selected.length, new Set(selected).size);
    assert.equal(
      selected.reduce((s, i) => s + items[i][1], 0),
      best,
    );
    assert.ok(selected.reduce((s, i) => s + items[i][0], 0) <= capacity);
  }
  const dsu = run("dsu", {
    n: 5,
    pairs: [
      [0, 1],
      [2, 3],
      [0, 2],
      [3, 1],
    ],
  });
  assert.ok(
    dsu.events.some(
      (e) => e.type === "compress" && e.patch.vars.parent[3] === 0,
    ),
  );
  const text = "acbaacba";
  for (let l = 0; l < text.length; l++)
    for (let r = l; r <= text.length; r++) {
      const expected = [...text.slice(l, r)].reduce(
        (v, c) => (31 * v + c.charCodeAt(0)) % 1009,
        0,
      );
      assert.equal(run("string-hash", { text, l, r }).result, expected);
    }
});

test("startup is outside the VM budget and both work and time are bounded", () => {
  let clock = 0;
  const interrupt = executionBudget(() => clock);
  clock = 2000;
  assert.equal(interrupt(), false);
  clock += 849;
  assert.equal(interrupt(), false);
  clock++;
  assert.equal(interrupt(), true);
  const bounded = executionBudget(() => 0);
  for (let i = 0; i < 1200; i++) assert.equal(bounded(), false);
  assert.equal(bounded(), true);
});
