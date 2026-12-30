import test from "node:test";
import assert from "node:assert/strict";
import variant from "@jitl/quickjs-singlefile-cjs-release-sync";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import { sandboxSource, readRun } from "../src/app/studio/sandbox.ts";
import list from "../src/app/hundred/list.json" with { type: "json" };
import details from "../src/app/hundred/details.json" with { type: "json" };
const vm = await newQuickJSWASMModuleFromVariant(variant);
test("100 distinct entries with complete topic coverage", () => {
  assert.equal(new Set(list.map((x) => x.title)).size, 100);
  assert.equal(list.length, 100);
  list.forEach(({ id, group }, i) => {
    assert.equal(id, i + 1);
    assert.equal(group, Math.floor(i / 10));
  });
});
for (const { id, title } of list)
  test(id + " " + title, () => {
    const { solution, tests } = details[id];
    assert.ok(tests.length >= 3);
    for (const { args, expected } of tests) {
      const source = sandboxSource(
        solution,
        args[0],
        args[1] ?? (args.length === 1 ? 0 : null),
      );
      assert.deepEqual(
        readRun(
          vm.evalCode(source, {
            memoryLimitBytes: 12582912,
            maxStackSizeBytes: 262144,
            shouldInterrupt: (() => {
              const end = Date.now() + 850;
              return () => Date.now() > end;
            })(),
          }),
        ).result,
        expected,
      );
    }
  });
import {
  record,
  validHundred,
  status,
  due,
  activitySummary,
} from "../src/app/hundred/model.ts";
test("a delayed independent solve earns mastery and retries reopen review", () => {
  const now = Date.UTC(2026, 11, 30, 10),
    later = now + 2 * 86400000;
  const data = record({}, 1, true, now, false);
  assert.equal(status(data, 1), "Solved");
  assert.equal(activitySummary(data, now).streak, 1);
  assert.ok(!due(data, 1, now));
  assert.ok(due(data, 1, later));
  assert.equal(
    status({ ...data, ...record(data, 1, true, later, true) }, 1),
    "Solved",
  );
  Object.assign(data, record(data, 1, true, later, false));
  assert.equal(status(data, 1), "Mastered");
  Object.assign(data, record(data, 1, false, later + 1, false));
  assert.equal(status(data, 1), "Solved");
  assert.ok(due(data, 1, later + 1));
  for (const [key, value] of Object.entries(data))
    assert.ok(validHundred(key, value));
  for (const k of ["hs-101", "hs-0", "hb-01", "hd4-2", "ha-99-extra"])
    assert.equal(validHundred(k, "yes"), false);
});
