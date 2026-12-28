import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cheatsheets } from "../src/app/cheatsheets-data.ts";
import {
  externalCheatsheets,
  externalCheatsheetsSha,
} from "../src/app/cheatsheets-external-data.ts";
import { splitSheet, matchBlock, copySource } from "../src/app/sheet-model.ts";

function read(slug) {
  return splitSheet(
    readFileSync(
      new URL("../public/cheatsheets/" + slug + ".md", import.meta.url),
      "utf8",
    ),
  );
}

test("every indexed cheat sheet has addressable reference entries", () => {
  for (const { slug } of cheatsheets) {
    const entries = read(slug);
    assert.ok(entries.length, slug);
    entries.forEach(({ index, group, title, body }, i) => {
      assert.equal(index, i);
      assert.ok(group && title && body, slug);
      // Jekyll/kramdown machinery must not leak into reader prose (code
      // fences may legitimately contain e.g. Elixir {:ok, _} tuples, and
      // inline code may quote syntax like `HEAD^{:/fix}`). The kramdown
      // sheet itself teaches the attribute syntax, so its examples are
      // content, not leakage.
      if (slug !== "kramdown") {
        const prose = body
          .replace(/```[\s\S]*?(```|$)/g, "")
          .replace(/`[^`\n]*`/g, "");
        assert.doesNotMatch(prose, /\{:|\{%/, slug);
      }
    });
  }
});

test("Bash search keeps the command and its explanation together", () => {
  const bash = read("bash");
  const variables = bash.find((b) => b.title === "Variables");
  assert.ok(variables, "Variables block missing");
  assert.match(variables.body, /name="John"/);
  const results = bash.map((b) => matchBlock(b, "Variables")).join("");
  assert.match(results, /name=/);
  assert.ok(
    bash.some((b) => b.title === "Variables"),
    "Variables block should be addressable by title",
  );
});

test("examples survive Markdown normalization and shell copying", () => {
  const code = "~~~md\n## comment\n<kbd>shift</kbd>\n~~~";
  const blocks = splitSheet(
    "---\ntitle: Example\n---\n## Group\n### Test {.foo}\n" + code,
  );
  assert.deepEqual(blocks, [
    { title: "Test", group: "Group", body: code, index: 0 },
  ]);
  assert.equal(
    copySource("$ git status\n$ git log\n", "shell"),
    "git status\ngit log",
  );
  assert.equal(copySource("$ x\n", "text"), "$ x");
});

test("kramdown attributes and Liquid lines are stripped for devhints sheets", () => {
  const blocks = splitSheet(
    "---\ntitle: X\ncategory: CLI\n---\n## G\n{: .-intro}\n### T\nbody text {: .lead}\n{% include foo %}\nmore\n{: .-unclosed\nafter",
  );
  assert.equal(blocks.length, 1);
  assert.doesNotMatch(blocks[0].body, /\{:|\{%/);
  assert.match(blocks[0].body, /body text/);
  assert.match(blocks[0].body, /after/);
});

test("shortcut lookup retains the table header", () => {
  const [block] = splitSheet(
    "## Actions\n| Action | Key |\n|---|---|\n| Open | Ctrl O |\n| Quit | Ctrl Q |",
  );
  assert.equal(
    matchBlock(block, "QUIT"),
    "| Action | Key |\n|---|---|\n| Quit | Ctrl Q |",
  );
  assert.equal(matchBlock(block, "no matches"), "");
});

test("external index is metadata-only and disjoint from the MIT pin", () => {
  const internal = new Set(cheatsheets.map((s) => s.slug));
  assert.ok(externalCheatsheets.length > 1000, "expected the post-pin upstream sheets");
  assert.ok(externalCheatsheetsSha.length >= 7);
  for (const s of externalCheatsheets) {
    assert.ok(!internal.has(s.slug), `${s.slug} is both vendored and external`);
    assert.equal(s.url, `https://devhints.io/${s.slug}`);
    assert.ok(s.title.trim().length >= 1, `empty title for ${s.slug}`);
    assert.ok(!("body" in s), "external entries must not carry body text");
  }
});
