import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  collectionPins,
  collectionFiles,
  cpArticles,
  trekhlebTopics,
  neetcodeProblems,
  doocsProblems,
  doocsBasicArticles,
} from "../src/app/collections-data.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const notice = readFileSync(path.join(root, "THIRD-PARTY-NOTICES.md"), "utf8");
const slugs = Object.keys(collectionPins);

const walkRel = (dir, base = dir, out = []) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkRel(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out;
};

test("library: notices record all eight pinned revisions and licenses", () => {
  assert.equal(slugs.length, 8);
  for (const slug of slugs)
    assert.ok(notice.includes(collectionPins[slug]), `notice missing pin for ${slug}`);
  for (const s of [
    "TheAlgorithms/Python",
    "TheAlgorithms/TypeScript",
    "TheAlgorithms/JavaScript",
    "TheAlgorithms/website",
    "trekhleb/javascript-algorithms",
    "cp-algorithms/cp-algorithms",
    "neetcode-gh/leetcode",
    "doocs/leetcode",
    "GPL-3.0 (isolated tree",
    "CC-BY-SA-4.0",
    "no problem statements",
  ])
    assert.ok(notice.includes(s), `notice missing ${s}`);
});

test("library: generated manifests match the vendored trees on disk", () => {
  for (const slug of slugs) {
    assert.deepEqual(
      [...collectionFiles[slug]].sort(),
      walkRel(path.join(root, "public", slug)).sort(),
      `${slug}: manifest differs from disk — run scripts/gen-collections.mjs`,
    );
    assert.ok(collectionFiles[slug].length > 50, `${slug}: snapshot looks incomplete`);
  }
});

test("library: LICENSE files are present with the expected license", () => {
  const lic = (slug, file) =>
    readFileSync(path.join(root, "public", slug, file), "utf8");
  assert.ok(lic("ta-python", "LICENSE.md").includes("MIT License"));
  assert.ok(lic("ta-typescript", "LICENSE").includes("MIT License"));
  assert.ok(lic("ta-javascript", "LICENSE").includes("GNU GENERAL PUBLIC LICENSE"));
  assert.ok(lic("ta-javascript", "LICENSE").includes("Version 3"));
  assert.ok(lic("ta-website", "LICENSE").includes("MIT License"));
  assert.ok(lic("trekhleb", "LICENSE").includes("MIT"));
  assert.ok(lic("cp-algorithms", "LICENSE").includes("Attribution-ShareAlike 4.0"));
  assert.ok(lic("neetcode", "LICENSE").includes("MIT License"));
  assert.ok(lic("doocs", "LICENSE").includes("Attribution-ShareAlike 4.0"));
});

test("library: GPL JavaScript tree stays isolated from app source", () => {
  const appDir = path.join(root, "src", "app");
  for (const f of readdirSync(appDir)) {
    if (!/\.(ts|tsx)$/.test(f)) continue;
    const text = readFileSync(path.join(appDir, f), "utf8");
    assert.ok(
      !/from\s+["'][^"']*ta-javascript/.test(text) && !/import\s+["'][^"']*ta-javascript/.test(text),
      `${f} must not import the GPL-3.0 tree`,
    );
  }
});

test("cp-algorithms: every article is indexed with a real title", () => {
  const md = collectionFiles["cp-algorithms"].filter(
    (f) => f.startsWith("src/") && f.endsWith(".md"),
  );
  assert.equal(cpArticles.length, md.length);
  assert.ok(cpArticles.length >= 150);
  for (const a of cpArticles) {
    assert.ok(a.title.trim().length >= 2, `empty title for ${a.path}`);
    assert.ok(a.section.trim().length >= 2, `empty section for ${a.path}`);
    assert.ok(collectionFiles["cp-algorithms"].includes(a.path));
  }
});

test("trekhleb: topics point at vendored English READMEs and code", () => {
  assert.ok(trekhlebTopics.length >= 100);
  const set = new Set(collectionFiles.trekhleb);
  for (const t of trekhlebTopics) {
    assert.ok(set.has(t.readme), `missing readme ${t.readme}`);
    assert.ok(t.title.trim().length >= 2);
    for (const c of [...t.code, ...t.tests]) assert.ok(set.has(c), `missing ${c}`);
  }
  // Translations are intentionally excluded.
  assert.ok(!collectionFiles.trekhleb.some((f) => /README\.[a-z]{2}-/i.test(f)));
});

test("neetcode: solutions only, and every indexed path is vendored", () => {
  const set = new Set(collectionFiles.neetcode);
  assert.ok(neetcodeProblems.length >= 400);
  const langs = new Set(["python", "javascript", "java", "cpp"]);
  for (const p of neetcodeProblems) {
    const keys = Object.keys(p.solutions);
    assert.ok(keys.length >= 1);
    for (const k of keys) {
      assert.ok(langs.has(k), `unexpected vendored language ${k}`);
      assert.ok(set.has(p.solutions[k]), `missing ${p.solutions[k]}`);
    }
    assert.ok(p.title.trim().length >= 2);
  }
  // No article write-ups / problem-statement material is vendored.
  assert.ok(!collectionFiles.neetcode.some((f) => f.startsWith("articles/") || f.startsWith("hints/")));
});

test("doocs: code-only slice — no per-problem READMEs (LeetCode statements)", () => {
  const set = new Set(collectionFiles.doocs);
  assert.ok(doocsProblems.length >= 150);
  for (const p of doocsProblems) {
    assert.ok(p.num >= 1 && p.num <= 199, `slice out of range: ${p.num}`);
    for (const rel of Object.values(p.solutions)) {
      assert.ok(set.has(rel), `missing ${rel}`);
      assert.match(rel, /\/Solution\.(py|java|cpp|js)$/);
    }
  }
  assert.ok(
    !collectionFiles.doocs.some((f) => /^solution\/.+\/README/.test(f)),
    "doocs per-problem READMEs must not be vendored",
  );
  for (const f of doocsBasicArticles) assert.ok(set.has(f), `missing basic article ${f}`);
});

test("library: no chat invites in vendored Markdown", () => {
  for (const slug of slugs) {
    for (const f of collectionFiles[slug]) {
      if (!f.endsWith(".md")) continue;
      const text = readFileSync(path.join(root, "public", slug, f), "utf8");
      assert.ok(!/wa\.me\/|chat\.whatsapp\.com/i.test(text), `chat invite in ${slug}/${f}`);
    }
  }
});

test("library: the app wires #library and collection routes", () => {
  const page = readFileSync(path.join(root, "src", "app", "page.tsx"), "utf8");
  assert.ok(page.includes("libraryRoutes"), "page.tsx should route the library");
  assert.ok(page.includes("./collections"), "page.tsx should load the collections viewer");
  for (const slug of slugs) assert.ok(page.includes(`"${slug}"`), `page.tsx missing ${slug}`);
  const menu = readFileSync(path.join(root, "src", "app", "site-menu.tsx"), "utf8");
  assert.ok(menu.includes('"library"'), "site menu should link the library");
  assert.ok(existsSync(path.join(root, "src", "app", "collections.tsx")));
  assert.ok(existsSync(path.join(root, "src", "app", "collections-data.ts")));
});

test("library: vendored trees are excluded from app typecheck and lint", () => {
  const tsconfig = readFileSync(path.join(root, "tsconfig.json"), "utf8");
  const eslint = readFileSync(path.join(root, "eslint.config.mjs"), "utf8");
  for (const slug of slugs) {
    assert.ok(tsconfig.includes(`"public/${slug}"`), `tsconfig should exclude ${slug}`);
    assert.ok(eslint.includes(`public/${slug}/**`), `eslint should ignore ${slug}`);
  }
});

test("library: generated data declares its regeneration command", () => {
  const text = readFileSync(path.join(root, "src", "app", "collections-data.ts"), "utf8");
  assert.ok(text.includes("scripts/gen-collections.mjs"));
  assert.ok(text.includes("pinned upstream revisions"));
});
