import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  interviewCompanies,
  interviewQuestionFiles,
  interviewQuestionsSha,
  interviewQuestionTotal,
} from "../src/app/interview-questions-data.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const baciqRoot = path.join(root, "public", "big-companies-interview-questions");
const notice = readFileSync(path.join(root, "THIRD-PARTY-NOTICES.md"), "utf8");

const walkRel = (dir, base = dir) => {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkRel(full, base));
    else out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out;
};

test("notices record the pinned revision and license", () => {
  assert.ok(notice.includes(interviewQuestionsSha), "notice missing pinned SHA");
  assert.ok(notice.includes("CC0-1.0"), "notice should record the CC0 license for interview questions");
  assert.ok(notice.includes("realabbas/big-companies-interview-questions"));
});

test("launch: GPL cheat sheets are absent from the commercial bundle", () => {
  // Fechin/reference cheatsheets are GPL-3.0 — removed before launch (see
  // THIRD-PARTY-NOTICES.md). The CC0 interview-question bank stays.
  assert.ok(!existsSync(path.join(root, "public", "cheatsheets")), "public/cheatsheets must not ship");
  assert.ok(!existsSync(path.join(root, "src", "app", "cheatsheets-data.ts")), "cheatsheets-data.ts must not exist");
  assert.ok(!existsSync(path.join(root, "src", "app", "cheatsheets.tsx")), "cheatsheets.tsx must not exist");
});

test("interview questions: every company file is indexed and counts match file contents", () => {
  const dirs = readdirSync(path.join(baciqRoot, "companies"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const indexed = interviewCompanies.filter((c) => c.path).map((c) => c.path);
  assert.equal(indexed.length, dirs.length, "every company file must appear in the generated index");
  for (const dir of dirs) {
    const rel = `companies/${dir}/${dir}.md`;
    const entry = interviewCompanies.find((c) => c.path === rel);
    assert.ok(entry, `missing index entry for ${rel}`);
    const text = readFileSync(path.join(baciqRoot, rel), "utf8");
    const count = text.split(/\r?\n/).filter((l) => l.trimStart().startsWith("- ")).length;
    assert.equal(entry.questions, count, `question count drifted for ${rel} — run scripts/gen-vendor-data.mjs`);
  }
  assert.deepEqual([...interviewQuestionFiles].sort(), walkRel(baciqRoot).sort(), "interviewQuestionFiles manifest differs from disk");
  assert.equal(interviewQuestionTotal, interviewCompanies.reduce((n, c) => n + c.questions, 0));
  const external = interviewCompanies.filter((c) => !c.path);
  assert.equal(external.length, 1);
  assert.ok(external[0].externalUrl?.startsWith("https://"));
  const lic = readFileSync(path.join(baciqRoot, "LICENSE"), "utf8");
  assert.ok(/CC0|creativecommons|commons/i.test(lic), "CC0 LICENSE file missing or wrong");
});

test("no chat invites in the vendored collection", () => {
  for (const file of [...walkRel(baciqRoot)]) {
    if (!/\.(md|txt)$/i.test(file)) continue;
    const rootDir = baciqRoot;
    const text = readFileSync(path.join(rootDir, file), "utf8");
    assert.ok(!/wa\.me\/|chat\.whatsapp\.com/i.test(text), `chat invite found in ${file}`);
  }
});

test("the app wires the interview-question collection", () => {
  const page = readFileSync(path.join(root, "src", "app", "page.tsx"), "utf8");
  assert.ok(page.includes('page === "interview-questions"'), "page.tsx should route #interview-questions");
  assert.ok(!page.includes('page === "cheatsheets"'), "page.tsx must not route the removed GPL cheatsheets");
  for (const viewer of ["interview-questions.tsx", "vendor-md.tsx"]) {
    assert.ok(existsSync(path.join(root, "src", "app", viewer)), `${viewer} missing`);
  }
});

test("generated data files declare their regeneration command", () => {
  for (const f of ["interview-questions-data.ts"]) {
    const text = readFileSync(path.join(root, "src", "app", f), "utf8");
    assert.ok(text.includes("scripts/gen-vendor-data.mjs"), `${f} should point at the generator`);
    assert.ok(text.includes("pinned upstream revision"), `${f} should record the pinned revision`);
  }
});
