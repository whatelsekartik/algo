import { test } from "node:test";
import assert from "node:assert/strict";
import { sortingEvents, sortingStates } from "../src/app/sorting-engine.ts";
for (const kind of ["merge", "quick", "heap", "shell", "radix", "bucket"])
  test(`${kind} sorting events reconstruct correct results`, () => {
    const inputs = [
      [],
      [1],
      [3, 2, 1],
      [1, 2, 3],
      [0, 0, 0],
      [-3, 2, -1, 2],
      [99, -99, 0],
    ];
    let seed = 19;
    for (let k = 0; k < 30; k++) {
      const a = [];
      for (let i = 0; i < k % 11; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        a.push((seed % 15) - 7);
      }
      inputs.push(a);
    }
    for (const input of inputs) {
      const original = [...input],
        events = sortingEvents(kind, input),
        states = sortingStates(input, events),
        end = states.at(-1);
      assert.deepEqual(input, original);
      assert.deepEqual(
        end.values,
        [...input].sort((a, b) => a - b),
      );
      assert.equal(end.complete, true);
      assert.deepEqual(events, sortingEvents(kind, input));
      assert.equal(states.length, events.length + 1);
      assert.equal(
        end.comparisons,
        events.filter((e) => e.type === "compare").length,
      );
      assert.equal(end.swaps, events.filter((e) => e.type === "swap").length);
      assert.equal(
        end.writes,
        2 * end.swaps + events.filter((e) => e.type === "write").length,
      );
      for (let i = 0; i < events.length; i++)
        if (events[i].type === "compare" && events[i].source === "aux")
          assert.ok(
            events[i].indices.every((n) => n >= 0 && n < states[i].aux.length),
          );
    }
  });
