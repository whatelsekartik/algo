import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  collectionPins,
  collectionFiles,
  trekhlebTopics,
  neetcodeProblems,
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

test("library: notices record all five pinned revisions and licenses", () => {
  assert.equal(slugs.length, 5);
  for (const slug of slugs)
    assert.ok(notice.includes(collectionPins[slug]), `notice missing pin for ${slug}`);
  for (const s of [
    "TheAlgorithms/Python",
    "TheAlgorithms/TypeScript",
    "TheAlgorithms/website",
    "trekhleb/javascript-algorithms",
    "neetcode-gh/leetcode",
    "CC-BY-SA-4.0",
    "linked upstream",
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
  assert.ok(lic("ta-website", "LICENSE").includes("MIT License"));
  assert.ok(lic("trekhleb", "LICENSE").includes("MIT"));
  assert.ok(lic("neetcode", "LICENSE").includes("MIT License"));
});

test("launch: GPL and unlicensed trees are absent from the commercial bundle", () => {
  // Removed before launch (see THIRD-PARTY-NOTICES.md): TheAlgorithms/JavaScript
  // and the Fechin cheatsheets are GPL-3.0; the Intern Prep Series has no
  // license; cp-algorithms and doocs are CC-BY-SA-4.0 and are linked upstream
  // instead. (The cheat-sheet slot is now filled by the MIT-licensed
  // rstacruz pin — see tests/vendored-collections.mjs.)
  for (const slug of [
    "ta-javascript",
    "intern-prep-series-25",
    "cp-algorithms",
    "doocs",
  ])
    assert.ok(
      !existsSync(path.join(root, "public", slug)),
      `public/${slug} must not ship in the commercial bundle`,
    );
});

test("cp-algorithms and doocs are linked upstream, not vendored", () => {
  const collections = readFileSync(path.join(root, "src", "app", "collections.tsx"), "utf8");
  assert.ok(collections.includes("ExternalCard"), "outbound link card missing");
  assert.ok(collections.includes("CC-BY-SA-4.0 (upstream)"), "CC-BY-SA attribution missing");
  assert.ok(collections.includes("https://github.com/cp-algorithms/cp-algorithms"));
  assert.ok(collections.includes("https://github.com/doocs/leetcode"));
  assert.ok(!collectionFiles["cp-algorithms"], "cp-algorithms must not be in the vendored manifest");
  assert.ok(!collectionFiles["doocs"], "doocs must not be in the vendored manifest");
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

import {
  LIBRARY_SLUGS,
  pinLabel,
  pinOf,
  pinStatus,
  vendoredBlobUrl,
} from "../src/app/library-model.ts";

test("library: pin helpers never dereference a missing revision", () => {
  // Regression: LibraryIndex used to call .slice() on collectionPins[slug]
  // for every collection, including the two linked-upstream ones that have
  // no pin at all, crashing #library.
  for (const slug of LIBRARY_SLUGS) {
    const status = pinStatus(collectionPins, slug);
    const label = pinLabel(collectionPins, slug);
    assert.equal(typeof label, "string");
    assert.ok(label.length > 0, `${slug} should have a pin label`);
    if (status.kind === "vendored") {
      assert.equal(status.pin, collectionPins[slug]);
      assert.equal(status.short, collectionPins[slug].slice(0, 7));
      assert.equal(label, `pinned ${status.short}`);
    } else {
      assert.equal(pinOf(collectionPins, slug), undefined);
      assert.equal(label, "linked upstream");
    }
  }
});

test("library: linked collections are exactly the unpinned ones", () => {
  const linked = LIBRARY_SLUGS.filter(
    (s) => pinStatus(collectionPins, s).kind === "linked",
  );
  assert.deepEqual(linked, ["cp-algorithms", "doocs"]);
  const vendored = LIBRARY_SLUGS.filter(
    (s) => pinStatus(collectionPins, s).kind === "vendored",
  );
  assert.deepEqual(
    [...vendored].sort(),
    Object.keys(collectionPins).sort(),
  );
});

test("library: pin helpers tolerate missing, blank and malformed records", () => {
  assert.equal(pinOf({}, "anything"), undefined);
  assert.equal(pinOf({ a: "" }, "a"), undefined);
  assert.equal(pinOf({ a: "   " }, "a"), undefined);
  assert.equal(pinOf({ a: 42 }, "a"), undefined);
  assert.equal(pinOf(null, "a"), undefined);
  assert.equal(pinLabel({}, "x"), "linked upstream");
  assert.equal(pinLabel({}, "x").includes("undefined"), false);
  assert.deepEqual(pinStatus({ a: "abcdef123456" }, "a"), {
    kind: "vendored",
    pin: "abcdef123456",
    short: "abcdef1",
  });
});

test("library: upstream blob urls fall back to the branch without a pin", () => {
  assert.equal(
    vendoredBlobUrl(
      { x: "abc1234567" },
      "x",
      "https://github.com/o/r/",
      "main",
      "a b/c.md",
    ),
    "https://github.com/o/r/blob/abc1234567/a%20b/c.md",
  );
  assert.equal(
    vendoredBlobUrl({}, "x", "https://github.com/o/r", "main", "a.md"),
    "https://github.com/o/r/blob/main/a.md",
  );
  assert.equal(
    vendoredBlobUrl({}, "x", "https://github.com/o/r", "", "a.md"),
    null,
  );
});

test("library: collections.tsx renders pins through the safe helpers", () => {
  const source = readFileSync(
    path.join(root, "src", "app", "collections.tsx"),
    "utf8",
  );
  assert.ok(!/collectionPins\[[^\]]+\]\.slice/.test(source), "unguarded pin slice");
  assert.ok(source.includes("pinLabel(collectionPins"));
  assert.ok(source.includes("pinStatus(collectionPins"));
});
