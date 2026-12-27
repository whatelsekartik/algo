import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  prepSeriesMeta,
  prepTrackSections,
  prepDsaSpecials,
  prepInterviews,
  prepResourceGroups,
  PREP_SHA,
} from "../src/app/prep-series-data.ts";
import { prepManifest, prepManifestSha } from "../src/app/prep-manifest.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const vendoredRoot = path.join(root, "public", "intern-prep-series-25");
const notice = readFileSync(path.join(root, "THIRD-PARTY-NOTICES.md"), "utf8");

const walk = (dir) => {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(path.relative(vendoredRoot, full).split(path.sep).join("/"));
  }
  return out;
};
const manifestSet = new Set(prepManifest);
const decodePrepHref = (href) => {
  assert.ok(href.startsWith("#prep/"), `not an in-app prep route: ${href}`);
  return decodeURIComponent(href.slice("#prep/".length));
};

test("provenance notice exists and records the pinned revision and missing license", () => {
  assert.ok(notice.includes(prepManifestSha), "notice should contain the pinned SHA");
  assert.ok(/no LICENSE|unlicensed|carries no license/i.test(notice), "notice should state the upstream license status");
  assert.ok(/DevClub, IIT Delhi/i.test(notice), "notice should attribute the authors");
  assert.ok(PREP_SHA === prepManifestSha && prepSeriesMeta.sha === prepManifestSha);
});

test("manifest matches the vendored tree exactly, with no empty or duplicate entries", () => {
  const onDisk = walk(vendoredRoot).sort();
  const sortedManifest = [...prepManifest].sort();
  assert.deepEqual(sortedManifest, onDisk, "manifest and vendored tree differ — regenerate scripts/gen-prep-manifest.mjs");
  assert.equal(new Set(prepManifest).size, prepManifest.length, "duplicate manifest entries");
  assert.ok(prepManifest.length > 200, "snapshot looks incomplete");
});

test("no personal contact details or chat invites were vendored", () => {
  for (const rel of prepManifest) {
    if (!/\.(md|markdown|txt|cpp|py|js|json|ya?ml)$/i.test(rel)) continue;
    const text = readFileSync(path.join(vendoredRoot, rel), "utf8");
    assert.ok(!text.includes("9873886151"), `personal phone number leaked into ${rel}`);
    assert.ok(!/wa\.me|chat\.whatsapp\.com/i.test(text), `chat invite link in ${rel}`);
  }
});

test("40-day fundamentals track covers days 1-40 exactly once and resolves in-app", () => {
  const days = prepTrackSections.flatMap((s) => s.days);
  assert.equal(days.length, 40);
  assert.deepEqual(
    [...days].map((d) => d.day).sort((a, b) => a - b),
    Array.from({ length: 40 }, (_, i) => i + 1),
  );
  for (const d of days) {
    assert.ok(d.topic.length >= 8);
    const rel = decodePrepHref(d.href);
    assert.ok(rel.endsWith(`Day${String(d.day).padStart(2, "0")}/dev.md`), `day/path mismatch: ${rel}`);
    assert.ok(manifestSet.has(rel), `missing vendored file: ${rel}`);
  }
});

test("DSA specials resolve in-app; published solutions list real vendored files", () => {
  const seen = new Set();
  for (const s of prepDsaSpecials) {
    const key = `${s.day}:${s.topic}`;
    assert.ok(!seen.has(key));
    seen.add(key);
    assert.ok(s.day >= 1 && s.day <= 40);
    const notes = decodePrepHref(s.notesHref);
    assert.ok(notes.includes(`Day${String(s.day).padStart(2, "0")}/DSA - ${s.topic}`), `notes mismatch: ${notes}`);
    assert.ok(manifestSet.has(notes), `missing vendored notes: ${notes}`);
    if (s.solvedProblems !== null) {
      assert.ok(s.solutions.length >= s.solvedProblems, `${s.topic}: fewer solution files than solved problems`);
      for (const f of s.solutions) assert.ok(manifestSet.has(f), `missing vendored solution: ${f}`);
    } else {
      assert.equal(s.solutions.length, 0);
    }
  }
});

test("interview write-ups are vendored, unique and attributed", () => {
  assert.equal(prepInterviews.length, 24);
  const hrefs = new Set(prepInterviews.map((x) => x.href));
  assert.equal(hrefs.size, prepInterviews.length);
  for (const x of prepInterviews) {
    assert.ok(manifestSet.has(x.path), `missing vendored write-up: ${x.path}`);
    assert.ok(decodePrepHref(x.href) === x.path);
    assert.ok(x.org.length >= 2 && x.role.length >= 4 && x.author.length >= 2);
  }
});

test("curated external resources remain https and unique (not vendored)", () => {
  const seen = new Set();
  for (const group of prepResourceGroups) {
    assert.ok(group.resources.length >= 2, `group ${group.id} looks empty`);
    for (const r of group.resources) {
      assert.ok(r.href.startsWith("https://"), `not https: ${r.href}`);
      assert.ok(!seen.has(r.href), `duplicate resource ${r.href}`);
      seen.add(r.href);
      assert.ok(r.label.length >= 3 && r.note.length >= 8);
    }
  }
});

test("the app wires the #prep route, viewer and search entry", () => {
  const page = readFileSync(path.join(root, "src", "app", "page.tsx"), "utf8");
  assert.ok(page.includes('page === "prep"'), "page.tsx should route #prep");
  assert.ok(page.includes("prep-doc"), "page.tsx should load the prep viewer");
  assert.ok(existsSync(path.join(root, "src", "app", "prep-doc.tsx")), "prep-doc.tsx missing");
  const noticePath = path.join(root, "THIRD-PARTY-NOTICES.md");
  assert.ok(statSync(noticePath).size > 500, "notice looks too small");
});
