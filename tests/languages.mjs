// These tests execute only static, repository-authored examples, never learner code.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { languageTopics, languageNames } from "../src/app/language-content.ts";

for (const topic of languageTopics) test(`${topic.title}: content and available language examples`, (t) => {
  assert.ok(topic.correct >= 0 && topic.correct < topic.choices.length);
  for (const language of languageNames) assert.ok(topic.code[language]);
  assert.equal(execFileSync(process.execPath, ["-e", topic.code.JavaScript], { encoding: "utf8", timeout: 5000 }).trim(), topic.output);
  if (spawnSync("python3", ["--version"]).status === 0) assert.equal(execFileSync("python3", ["-c", topic.code.Python], { encoding: "utf8", timeout: 5000 }).trim(), topic.output);
  else t.diagnostic("Python compiler unavailable; example not executed");
  const dir = mkdtempSync(join(tmpdir(), "algoground-language-test-"));
  try {
    if (spawnSync("g++", ["--version"]).status === 0) {
      writeFileSync(join(dir, "main.cpp"), topic.code["C++"]);
      execFileSync("g++", ["-std=c++17", "main.cpp", "-o", "example"], { cwd:dir, timeout:30000 });
      assert.equal(execFileSync(join(dir, "example"), [], { encoding:"utf8", timeout:5000 }).trim(), topic.output);
    } else t.diagnostic("C++ compiler unavailable; example not executed");
    if (spawnSync("javac", ["-version"]).status === 0 && spawnSync("java", ["-version"]).status === 0) {
      writeFileSync(join(dir, "Main.java"), topic.code.Java);
      execFileSync("javac", ["Main.java"], { cwd:dir, timeout:30000 });
      assert.equal(execFileSync("java", ["-cp", dir, "Main"], { encoding:"utf8", timeout:5000 }).trim(), topic.output);
    } else t.diagnostic("Java compiler/runtime unavailable; example not executed");
  } finally { rmSync(dir, { recursive:true, force:true }); }
});
