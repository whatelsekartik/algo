// Regenerates the generated data modules for the vendored collections:
//   src/app/cheatsheets-data.ts            from public/cheatsheets/ (MIT pin)
//   src/app/cheatsheets-external-data.ts   metadata-only index of sheets added
//                                          upstream after that pin (no body text)
//   src/app/interview-questions-data.ts    from public/big-companies-interview-questions/
// Pinned upstream revisions are recorded here and in THIRD-PARTY-NOTICES.md —
// bump both together when re-vendoring.
import {
  readFileSync,
  readdirSync,
  writeFileSync,
  statSync,
  mkdtempSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const yaml = (await import("yaml")).default;

export const pins = {
  cheatsheets: "bf059536c6403deadd404b25320df2dc4608537d",
  interviewQuestions: "c9af2abbab547fa0c66c88ff420fb7371ceeb68b",
};

// Upstream removed its LICENSE in the Mar 2024 Jekyll→Astro rewrite
// (44bdd41 / PR #2130, a technical restructure by the rights holder — no
// takedown). `pins.cheatsheets` therefore pins the final revision published
// under the MIT LICENSE (2024-03-27, LICENSE vendored verbatim). Sheets added
// upstream after that pin are indexed metadata-only at EXTERNAL_PIN below.
const EXTERNAL_PIN = "73d424f03ae068d1a8b3045032a49e564fe00382";

const pinned = (name, sha) =>
  `/** Generated from the vendored snapshot — pinned upstream revision ${sha}.
 * Do not edit by hand. Regenerate with: node scripts/gen-vendor-data.mjs
 * Source: public/${name}/ (see THIRD-PARTY-NOTICES.md).
 */\n`;

/* ---------- cheat sheets (rstacruz/cheatsheets, MIT-era pin) ---------- */
const parseSheetMeta = (file, text) => {
  const slug = file.slice(0, -3);
  const m = text.match(/^\s*---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  let title = slug,
    category = "Miscellaneous",
    tags = [];
  if (m) {
    try {
      const data = yaml.parse(m[1]) ?? {};
      if (data.title) title = String(data.title);
      if (data.category) category = String(data.category);
      else if (Array.isArray(data.categories) && data.categories.length)
        category = String(data.categories[0]);
      if (Array.isArray(data.tags))
        tags = data.tags.filter((x) => x != null).map(String);
    } catch {
      // Unparseable front matter: fall back to slug-derived values.
    }
  }
  return { slug, title, category, tags };
};
const SHEET_EXCLUDE = new Set([
  "README",
  "CONTRIBUTING",
  "index",
  "index@2016",
  // Contributor style guide (setext headings, WIP tag) — meta, not a sheet.
  "cheatsheet-styles",
]);

const sheetsDir = path.join(root, "public", "cheatsheets");
const sheets = [];
const sheetFiles = [];
for (const file of readdirSync(sheetsDir)) {
  sheetFiles.push(file);
  if (!file.endsWith(".md")) continue;
  if (SHEET_EXCLUDE.has(file.slice(0, -3))) continue;
  const text = readFileSync(path.join(sheetsDir, file), "utf8");
  // Skip redirect/include stubs (e.g. sh.md → /bash, strftime.md, jade.md):
  // front matter with redirect_to, or a body with no prose beyond Liquid
  // tags. The vendoring step deletes such files from public/cheatsheets/.
  const fm = text.match(/^\s*---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (fm && /(^|\n)redirect_to:/.test(fm[1])) continue;
  const body = text.slice(fm ? fm[0].length : 0);
  const hasProse = body
    .split("\n")
    .some((l) => l.trim() && !/^\s*\{%[^%]*%\}\s*$/.test(l));
  if (!hasProse) continue;
  sheets.push(parseSheetMeta(file, text));
}
sheetFiles.sort();
sheets.sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));
const categories = [...new Set(sheets.map((s) => s.category))].sort();
writeFileSync(
  path.join(root, "src", "app", "cheatsheets-data.ts"),
  `${pinned("cheatsheets", pins.cheatsheets)}export const cheatsheetsSha = ${JSON.stringify(pins.cheatsheets)};
export type Cheatsheet = { slug: string; title: string; category: string; tags: string[] };
export const cheatsheets: Cheatsheet[] = ${JSON.stringify(sheets)};
export const cheatsheetCategories: string[] = ${JSON.stringify(categories)};
export const cheatsheetFiles: string[] = ${JSON.stringify(sheetFiles)};
`,
);
console.log(`cheatsheets: ${sheets.length} sheets in ${categories.length} categories (MIT pin ${pins.cheatsheets.slice(0, 7)})`);

/* ---------- external sheets (metadata only, no body text) ----------
 * Downloads the pinned current upstream tarball and records only factual
 * metadata (slug/title/category/tags) for sheets not in the MIT pin. Bodies
 * are never copied: upstream carries no license at EXTERNAL_PIN, so each
 * entry links out to devhints.io/<slug> instead. */
const internalSlugs = new Set(sheets.map((s) => s.slug));
const extDir = mkdtempSync(path.join(tmpdir(), "rsta-cheatsheets-"));
const tarball = path.join(extDir, "upstream.tar.gz");
{
  const url = `https://codeload.github.com/rstacruz/cheatsheets/tar.gz/${EXTERNAL_PIN}`;
  let fetched = false;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`tarball fetch failed (${res.status})`);
    writeFileSync(tarball, Buffer.from(await res.arrayBuffer()));
    fetched = true;
  } catch {
    // Some environments (TLS-intercepting proxies) break Node's bundled CA
    // store; curl uses the system store and the same pinned URL.
    execFileSync("curl", ["-fsSL", url, "-o", tarball]);
    fetched = true;
  }
  if (!fetched) throw new Error("external index: tarball download failed");
  execFileSync("tar", ["xzf", tarball, "-C", extDir, "--strip-components=1"]);
}
const externalCheatsheets = [];
for (const file of readdirSync(extDir)) {
  if (!file.endsWith(".md")) continue;
  const slug = file.slice(0, -3);
  if (internalSlugs.has(slug) || SHEET_EXCLUDE.has(slug) || slug === "AGENTS")
    continue;
  const text = readFileSync(path.join(extDir, file), "utf8");
  const meta = parseSheetMeta(file, text);
  externalCheatsheets.push({ ...meta, url: `https://devhints.io/${slug}` });
}
externalCheatsheets.sort((a, b) =>
  a.title.localeCompare(b.title, "en", { sensitivity: "base" }),
);
writeFileSync(
  path.join(root, "src", "app", "cheatsheets-external-data.ts"),
  `/** Generated metadata index — pinned upstream revision ${EXTERNAL_PIN}.
 * Do not edit by hand. Regenerate with: node scripts/gen-vendor-data.mjs
 * METADATA ONLY: upstream dropped its LICENSE in the Mar 2024 rewrite, so no
 * sheet body text is vendored for these entries — titles, categories and tags
 * are factual metadata and every entry links out to devhints.io. Sheets from
 * the MIT-licensed pin live in src/app/cheatsheets-data.ts instead.
 */
export const externalCheatsheetsSha = ${JSON.stringify(EXTERNAL_PIN)};
export type ExternalCheatsheet = { slug: string; title: string; category: string; tags: string[]; url: string };
export const externalCheatsheets: ExternalCheatsheet[] = ${JSON.stringify(externalCheatsheets)};
`,
);
console.log(`external cheatsheets: ${externalCheatsheets.length} metadata-only entries (pinned ${EXTERNAL_PIN.slice(0, 7)})`);

/* ---------- big-companies-interview-questions ---------- */
const baciqDir = path.join(root, "public", "big-companies-interview-questions");
const overrides = new Map([
  ["247", "24*7 Innovation Labs"], ["amdocs", "Amdocs"], ["tcs", "TCS"], ["sap", "SAP Labs"],
  ["ge", "GE"], ["goldman", "Goldman Sachs"], ["morgan", "Morgan Stanley"], ["d-e-shaw", "D. E. Shaw"],
  ["vmware", "VMWare"], ["yatra", "Yatra.com"], ["maq", "MAQ Software"], ["ola", "Ola Cabs"],
  ["dell", "Dell"], ["exl", "EXL"], ["ntt", "NTT"], ["pnb", "PNB"], ["ps", "Problem Solutions"],
  ["wd", "WD"], ["exl", "EXL Service"], ["abco", "ABCO"],
]);
const titleCase = (slug) =>
  slug.split("-").map((w) => (w.length <= 2 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(" ");
const companies = [];
const baciqFiles = ["LICENSE"];
const companiesDir = path.join(baciqDir, "companies");
for (const dir of readdirSync(companiesDir)) {
  const full = path.join(companiesDir, dir);
  if (!statSync(full).isDirectory()) continue;
  const file = `${dir}.md`;
  const filePath = path.join(full, file);
  let text = "";
  try {
    text = readFileSync(filePath, "utf8");
  } catch {
    continue;
  }
  const questions = text.split(/\r?\n/).filter((l) => l.trimStart().startsWith("- ")).length;
  baciqFiles.push(`companies/${dir}/${file}`);
  companies.push({
    slug: dir,
    name: overrides.get(dir) ?? titleCase(dir),
    questions,
    path: `companies/${dir}/${file}`,
  });
}
baciqFiles.sort();
companies.push({
  slug: "facebook-gfg",
  name: "Facebook",
  questions: 36,
  path: null,
  externalUrl: "https://www.geeksforgeeks.org/tag/facebook/",
});
companies.sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
const totalQuestions = companies.reduce((sum, c) => sum + c.questions, 0);
writeFileSync(
  path.join(root, "src", "app", "interview-questions-data.ts"),
  `${pinned("big-companies-interview-questions", pins.interviewQuestions)}export const interviewQuestionsSha = ${JSON.stringify(pins.interviewQuestions)};
export type InterviewCompany = { slug: string; name: string; questions: number; path: string | null; externalUrl?: string };
export const interviewCompanies: InterviewCompany[] = ${JSON.stringify(companies)};
export const interviewQuestionTotal = ${totalQuestions};
export const interviewQuestionFiles: string[] = ${JSON.stringify(baciqFiles)};
`,
);
console.log(`interview questions: ${companies.length} companies, ${totalQuestions} listed questions`);
