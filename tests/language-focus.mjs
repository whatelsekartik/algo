// Execute only fixed examples authored in this repository, not learner code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { focusLessons } from '../src/app/language-focus-content.ts';
import { course } from '../src/app/course.ts';
for (const [language, lessons] of Object.entries(focusLessons)) test(`${language} focused examples`, t => {
 const dir=mkdtempSync(join(tmpdir(),'algoground-focus-'));
 try {
  for (const lesson of lessons) {
   assert.ok(course.some(c => c.id === lesson.related));
   assert.ok(lesson.correct >= 0 && lesson.correct < lesson.answers.length);
   let output;
   if (language === 'JavaScript') output=execFileSync(process.execPath,['-e',lesson.code],{encoding:'utf8',timeout:5000});
   else if (language === 'Python' && spawnSync('python3',['--version']).status === 0) output=execFileSync('python3',['-c',lesson.code],{encoding:'utf8',timeout:5000});
   else if (language === 'C++' && spawnSync('g++',['--version']).status === 0) { writeFileSync(join(dir,'main.cpp'),lesson.code); execFileSync('g++',['-std=c++17','main.cpp','-o','example'],{cwd:dir,timeout:30000}); output=execFileSync(join(dir,'example'),[],{encoding:'utf8',timeout:5000}); }
   else if (language === 'Java' && spawnSync('javac',['-version']).status === 0 && spawnSync('java',['-version']).status === 0) { writeFileSync(join(dir,'Main.java'),lesson.code); execFileSync('javac',['Main.java'],{cwd:dir,timeout:30000}); output=execFileSync('java',['-cp',dir,'Main'],{encoding:'utf8',timeout:5000}); }
   else { t.diagnostic(`${language} runtime unavailable; ${lesson.id} was not executed`); continue; }
   assert.equal(output.trim(),lesson.output,`${language}: ${lesson.id}`);
  }
 } finally { rmSync(dir,{recursive:true,force:true}); }
});
