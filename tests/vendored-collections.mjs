import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  cheatsheets,
  cheatsheetsSha,
  cheatsheetFiles,
} from "../src/app/cheatsheets-data.ts";
import {
  interviewCompanies,
  interviewQuestionFiles,
  interviewQuestionsSha,
  interviewQuestionTotal,
} from "../src/app/interview-questions-data.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const sheetsRoot = path.join(root, "public", "cheatsheets");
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

test("notices record both new pinned revisions and licenses", () => {
  for (const sha of [cheatsheetsSha, interviewQuestionsSha]) {
    assert.ok(notice.includes(sha), `notice missing pinned SHA ${sha}`);
  }
  assert.ok(notice.includes("GPL-3.0"), "notice should record the GPL-3.0 license for cheatsheets");
  assert.ok(notice.includes("CC0-1.0"), "notice should record the CC0 license for interview questions");
  assert.ok(notice.includes("Fechin/reference") && notice.includes("realabbas/big-companies-interview-questions"));
});

test("cheat sheets: generated index matches the vendored tree on disk", () => {
  const mdFiles = readdirSync(sheetsRoot).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).sort();
  assert.deepEqual([...cheatsheets].map((s) => s.slug).sort(), mdFiles, "generated sheet list differs from disk — run scripts/gen-vendor-data.mjs");
  assert.deepEqual([...cheatsheetFiles].sort(), walkRel(sheetsRoot).sort(), "cheatsheetFiles manifest differs from disk");
  assert.equal(cheatsheets.length, 217);
  for (const s of cheatsheets) {
    assert.ok(s.title.trim().length >= 1, `empty title for ${s.slug}`);
    assert.ok(s.category.trim().length >= 2, `empty category for ${s.slug}`);
  }
  const categories = new Set(cheatsheets.map((s) => s.category));
  assert.ok(categories.size >= 10, "expected at least ten categories");
  const lic = readFileSync(path.join(sheetsRoot, "LICENSE"), "utf8");
  assert.ok(lic.includes("GNU GENERAL PUBLIC LICENSE"), "GPL LICENSE file missing or wrong");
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

test("no chat invites in either vendored collection", () => {
  for (const file of [...walkRel(sheetsRoot), ...walkRel(baciqRoot)]) {
    if (!/\.(md|txt)$/i.test(file)) continue;
    const rootDir = file.startsWith("companies/") || file === "LICENSE" ? baciqRoot : sheetsRoot;
    const text = readFileSync(path.join(rootDir, file), "utf8");
    assert.ok(!/wa\.me\/|chat\.whatsapp\.com/i.test(text), `chat invite found in ${file}`);
  }
});

test("the app wires both new collections and the panels link to them", () => {
  const page = readFileSync(path.join(root, "src", "app", "page.tsx"), "utf8");
  assert.ok(page.includes('page === "cheatsheets"'), "page.tsx should route #cheatsheets");
  assert.ok(page.includes('page === "interview-questions"'), "page.tsx should route #interview-questions");
  const panels = readFileSync(path.join(root, "src", "app", "prep-series.tsx"), "utf8");
  assert.ok(panels.includes("#cheatsheets") && panels.includes("#interview-questions"), "prep panels should link to the new collections");
  for (const viewer of ["cheatsheets.tsx", "interview-questions.tsx", "vendor-md.tsx"]) {
    assert.ok(existsSync(path.join(root, "src", "app", viewer)), `${viewer} missing`);
  }
});

test("generated data files declare their regeneration command", () => {
  for (const f of ["cheatsheets-data.ts", "interview-questions-data.ts"]) {
    const text = readFileSync(path.join(root, "src", "app", f), "utf8");
    assert.ok(text.includes("scripts/gen-vendor-data.mjs"), `${f} should point at the generator`);
    assert.ok(text.includes("pinned upstream revision"), `${f} should record the pinned revision`);
  }
});
