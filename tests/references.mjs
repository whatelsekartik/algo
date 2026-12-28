import assert from "node:assert/strict";
import test from "node:test";
import { families } from "../src/app/studio/packs/define.ts";
import { packs } from "../src/app/studio/packs/index.ts";
import {
  CROSS_LINKS,
  REFERENCE_PROBLEMS,
} from "../src/app/studio/packs/references.ts";

test("every pack family has reference problems (dipjul index coverage)", () => {
  const categories = new Set(packs.map((p) => p.category));
  assert.deepEqual(new Set(families), categories);
  assert.deepEqual(new Set(Object.keys(REFERENCE_PROBLEMS)), categories);
  for (const family of families) {
    const refs = REFERENCE_PROBLEMS[family];
    assert.ok(refs.length >= 1 && refs.length <= 8, family);
    const slugs = new Set();
    for (const ref of refs) {
      assert.ok(ref.name.trim().length > 0, family);
      assert.match(
        ref.url,
        /^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/,
        `${family} -> ${ref.url}`,
      );
      const slug = ref.url.split("/problems/")[1].replace("/", "");
      assert.ok(!slugs.has(slug), `${family} duplicate ${slug}`);
      slugs.add(slug);
    }
  }
});

test("cross-links point at Algorithm Visualizer's MIT algorithms folders", () => {
  const keys = Object.keys(CROSS_LINKS);
  assert.ok(keys.length >= 4, keys.join(","));
  for (const [family, links] of Object.entries(CROSS_LINKS)) {
    assert.ok(families.includes(family), family);
    for (const link of links) {
      assert.ok(link.label.length > 0);
      assert.match(
        link.url,
        /^https:\/\/github\.com\/algorithm-visualizer\/algorithms\/tree\/master\//,
        link.url,
      );
    }
  }
});
