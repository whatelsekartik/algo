// Executes only fixed reference templates from this repository, never user code.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { course, sample } from "../src/app/course.ts";
import { program } from "../src/app/programs.ts";
import { trace } from "../src/app/engine.ts";
const python = spawnSync("python3", ["--version"]).status === 0;
const cpp = spawnSync("g++", ["--version"]).status === 0;
const java = spawnSync("javac", ["-version"]).status === 0 && spawnSync("java", ["-version"]).status === 0;
const arrayResults = new Set(["prefix", "bubble", "selection", "insertion", "stack", "queue"]);
for (const { id } of course) test(`reference ${id}: native language outputs`, (t) => {
 if (!python) t.diagnostic("Python unavailable; Python reference not executed");
 if (!cpp) t.diagnostic("C++ compiler unavailable; C++ reference not executed");
 if (!java) t.diagnostic("Java compiler/runtime unavailable; Java reference not executed");
 const dir = mkdtempSync(join(tmpdir(), "algoground-reference-"));
 try {
  for (const [a, t] of [sample(id), [[], 0]]) {
   const expected = trace(id, a, t).at(-1).result;
   function compare(actual) { if (id === 'binary' && a.includes(t)) assert.equal(a[actual], t); else assert.deepEqual(actual, expected); }
   if (python) compare(JSON.parse(execFileSync('python3', ['-c', program(id, 1, a, t)], {encoding:'utf8', timeout:5000}).trim()));
   if (cpp) {
    writeFileSync(join(dir,'main.cpp'), program(id, 2, a, t));
    execFileSync('g++',['-std=c++17','main.cpp','-o','program'],{cwd:dir,timeout:30000});
    const output=execFileSync(join(dir,'program'),[],{encoding:'utf8',timeout:5000}).trim();
    compare(arrayResults.has(id) ? output ? output.split(/\s+/).map(Number) : [] : Number(output));
   }
   if (java) {
    writeFileSync(join(dir,'Main.java'),program(id,3,a,t));
    execFileSync('javac',['Main.java'],{cwd:dir,timeout:30000});
    compare(JSON.parse(execFileSync('java',['-cp',dir,'Main'],{encoding:'utf8',timeout:5000}).trim()));
   }
  }
 } finally { rmSync(dir,{recursive:true,force:true}); }
});
