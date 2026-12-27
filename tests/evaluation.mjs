import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { course, sample } from "../src/app/course.ts";
import { program } from "../src/app/programs.ts";
import {
  evaluate,
  harness,
  parseResults,
  testCases,
} from "../src/app/evaluation.ts";
// Only the repository's own trusted fixtures are compiled in this suite.
for (const [lang, tool] of [
  [1, "python3"],
  [2, "g++"],
  [3, "javac"],
]) {
  test(
    tool + " · multi-case evaluation of every template",
    { skip: spawnSync(tool, ["--version"]).status !== 0 },
    () => {
      const cwd = mkdtempSync(join(tmpdir(), "ag-eval-"));
      try {
        const run = (cmd, ...args) =>
          execFileSync(cmd, args, { cwd, timeout: 60000, encoding: "utf8" });
        const fixtures = course.map(({ id }) => {
          const input = sample(id),
            cases = testCases(id, input);
          return {
            id,
            cases,
            src: harness(program(id, lang, ...input), lang, cases),
          };
        });
        let output = "";
        if (lang === 1)
          output = run(tool, "-c", fixtures.map((f) => f.src).join("\n"));
        if (lang === 2) {
          const sections = fixtures.map(
            ({ id, src }) =>
              "namespace " +
              id +
              "Test {\n" +
              src
                .slice(src.indexOf("using namespace"))
                .replace("int main()", "void runTests()") +
              "\n}",
          );
          writeFileSync(
            join(cwd, "suite.cpp"),
            "#include <iostream>\n#include <vector>\n" +
              sections.join("\n") +
              "\nint main(){" +
              fixtures.map((f) => f.id + "Test::runTests();").join("") +
              "}",
          );
          run(tool, "-std=c++17", "suite.cpp", "-o", "suite");
          output = run(join(cwd, "suite"));
        }
        if (lang === 3) {
          const classes = fixtures.map(({ id, src }) =>
            src
              .slice(src.indexOf("class Main"))
              .replace("class Main", "class " + id + "Test"),
          );
          writeFileSync(
            join(cwd, "Main.java"),
            "import java.util.Arrays;\n" +
              classes.join("\n") +
              "\nclass Main {public static void main(String[] args){" +
              fixtures.map((f) => f.id + "Test.main(args);").join("") +
              "}}",
          );
          run(tool, "Main.java");
          output = run("java", "-cp", cwd, "Main");
        }
        const results = parseResults(
          output,
          lang,
          fixtures.reduce((n, f) => n + f.cases.length, 0),
        );
        for (const f of fixtures)
          for (const input of f.cases)
            assert.ok(
              evaluate(f.id, input, results.shift()).ok,
              f.id + " " + JSON.stringify(input),
            );
      } finally {
        rmSync(cwd, { recursive: true, force: true });
      }
    },
  );
}
test("harness rejects invalid results, missing entry points and partial output", () => {
  assert.throws(() => harness("foo", 2, []));
  assert.throws(() => parseResults("1", 1, 2));
  assert.equal(evaluate("binary", [[3, 3], 3], 1).ok, true);
  assert.equal(evaluate("binary", [[3, 3], 3], 2).ok, false);
  assert.equal(evaluate("bubble", [[3, 1], 3], [3, 1]).ok, false);
});
