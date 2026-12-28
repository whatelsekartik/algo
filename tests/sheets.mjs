import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cheatsheets } from "../src/app/cheatsheets-data.ts";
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
      assert.doesNotMatch(body, /^background: bg-\[/m, slug);
    });
  }
});

test("Git search keeps the command and its explanation together", () => {
  const git = read("git");
  const results = git.map((b) => matchBlock(b, "Git Status")).join("");
  assert.match(results, /Show modified files/);
  assert.match(results, /git status/);
  assert.doesNotMatch(results, /git add \[file\]/);
  assert.ok(git.some((b) => b.title === "Make a change"));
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
