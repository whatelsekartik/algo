// Regenerates src/app/collections-data.ts from the vendored snapshots in
// public/<collection>/: file manifests for every collection, plus parsed
// indexes for cp-algorithms (article titles), trekhleb (topic READMEs),
// neetcode (problem metadata vs. vendored solutions) and doocs (code-only
// solution slice: problem number/title from directory names — the upstream
// per-problem READMEs, which reproduce LeetCode statements, are NOT vendored).
// Pinned upstream revisions are recorded here and in THIRD-PARTY-NOTICES.md —
// bump both together when re-vendoring. Run: node scripts/gen-collections.mjs
import { readFileSync, readdirSync, writeFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = (name) => path.join(root, "public", name);

export const pins = {
  "ta-python": "9059f70e80e3be3c987b9e7c20d63f5053b0d440",
  "ta-typescript": "19b4ced86c99815f142d4a46a028f55487b8038a",
  "ta-javascript": "5c39e87a9a31f279c60f830ad74a845e4788a517",
  "ta-website": "2a422fdcdbbb743da6bbaab9e5c343e7456b574d",
  trekhleb: "85293e3e2b88f4d2ce330d956b139cf628aa1e82",
  "cp-algorithms": "1de899be96f85c365e67e221bd9d964524eeb5b5",
  neetcode: "709fb846caf9e23538ebbff41f78549b596cb753",
  doocs: "3bac10ed2d7f42c636401c8853812fd519c025c4",
};

const walkRel = (dir, base = dir, out = []) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkRel(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out;
};

const files = {};
for (const slug of Object.keys(pins)) {
  const dir = pub(slug);
  if (!existsSync(dir)) throw new Error(`missing vendored tree public/${slug}`);
  files[slug] = walkRel(dir).sort();
  if (!files[slug].length) throw new Error(`vendored tree public/${slug} is empty`);
}

/* ---------- cp-algorithms: article titles + sections ---------- */
const firstHeading = (text) => {
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
  const m = body.match(/^#\s+(.+)$/m);
  return m ? m[1].trim().replace(/\s+/g, " ") : null;
};
const prettify = (s) =>
  s.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).trim();
const cpArticles = files["cp-algorithms"]
  .filter((f) => f.startsWith("src/") && f.endsWith(".md"))
  .map((f) => {
    const text = readFileSync(path.join(pub("cp-algorithms"), f), "utf8");
    const base = f.split("/").pop().replace(/\.md$/, "");
    const sectionRaw = f.split("/")[1];
    return {
      path: f,
      title: firstHeading(text) ?? prettify(base),
      section: sectionRaw === "src" || !f.includes("/", 4) ? "General" : prettify(sectionRaw),
    };
  })
  .sort((a, b) => a.section.localeCompare(b.section) || a.title.localeCompare(b.title));

/* ---------- trekhleb: topics with an English README ---------- */
const trekhlebTopics = [];
for (const f of files.trekhleb) {
  if (!/^src\/.+\/README\.md$/.test(f)) continue;
  const dir = path.dirname(f);
  const text = readFileSync(path.join(pub("trekhleb"), f), "utf8");
  const title =
    firstHeading(text) ?? prettify(path.basename(dir).replace(/-/g, " "));
  const code = files.trekhleb.filter(
    (x) =>
      path.dirname(x) === dir &&
      x.endsWith(".js") &&
      !x.includes("/__test__/"),
  );
  const tests = files.trekhleb.filter(
    (x) => x.startsWith(dir + "/__test__/") && x.endsWith(".js"),
  );
  const area = dir.split("/").slice(1, 3).join(" / ");
  trekhlebTopics.push({ dir, title: title.replace(/[*_`]/g, ""), area, readme: f, code, tests });
}
trekhlebTopics.sort((a, b) => a.title.localeCompare(b.title));

/* ---------- neetcode: metadata joined with vendored solutions ---------- */
const neetData = JSON.parse(
  readFileSync(path.join(pub("neetcode"), "problemSiteData.json"), "utf8"),
);
const neetLangs = [
  ["python", "python", ".py"],
  ["javascript", "javascript", ".js"],
  ["java", "java", ".java"],
  ["cpp", "cpp", ".cpp"],
];
const neetSet = new Set(files.neetcode);
const neetcodeProblems = neetData
  .map((p) => {
    const solutions = {};
    for (const [key, dir, ext] of neetLangs) {
      const rel = `${dir}/${p.code}${ext}`;
      if (neetSet.has(rel)) solutions[key] = rel;
    }
    return {
      code: p.code,
      title: p.problem,
      pattern: p.pattern ?? "",
      difficulty: p.difficulty ?? "",
      link: p.link ?? "",
      neetcode150: !!p.neetcode150,
      blind75: !!p.blind75,
      solutions,
    };
  })
  .filter((p) => Object.keys(p.solutions).length > 0)
  .sort((a, b) => a.code.localeCompare(b.code));

/* ---------- doocs: code-only slice, number/title from directory names ---------- */
const doocsLangs = [
  ["python", "Solution.py"],
  ["java", "Solution.java"],
  ["cpp", "Solution.cpp"],
  ["javascript", "Solution.js"],
];
const doocsProblems = [];
for (const rel of files.doocs) {
  const m = rel.match(/^solution\/(\d{4}-\d{4})\/(\d{4})\.(.+)\/Solution\.(\w+)$/);
  if (!m) continue;
}
const byProb = new Map();
for (const range of ["0000-0099", "0100-0199"]) {
  const base = path.join(pub("doocs"), "solution", range);
  if (!existsSync(base)) continue;
  for (const dir of readdirSync(base)) {
    const m = dir.match(/^(\d{4})\.(.+)$/);
    if (!m) continue;
    const solutions = {};
    for (const [key, fname] of doocsLangs) {
      const rel = `solution/${range}/${dir}/${fname}`;
      if (files.doocs.includes(rel)) solutions[key] = rel;
    }
    if (Object.keys(solutions).length)
      byProb.set(`${range}/${dir}`, {
        num: Number(m[1]),
        title: m[2],
        range,
        solutions,
      });
  }
}
doocsProblems.push(...[...byProb.values()].sort((a, b) => a.num - b.num));
const doocsBasic = files.doocs.filter((f) => f.startsWith("basic/") && f.endsWith(".md"));

/* ---------- emit ---------- */
const header = `/** Generated from the vendored snapshots — pinned upstream revisions in
 * collectionPins. Do not edit by hand. Regenerate with:
 *   node scripts/gen-collections.mjs
 * Source: public/<collection>/ (see THIRD-PARTY-NOTICES.md).
 */
`;
const body = `${header}export const collectionPins = ${JSON.stringify(pins, null, 1)} as Record<string, string>;
export const collectionFiles = ${JSON.stringify(files)} as Record<string, string[]>;
export type CpArticle = { path: string; title: string; section: string };
export const cpArticles: CpArticle[] = ${JSON.stringify(cpArticles)};
export type TrekhlebTopic = { dir: string; title: string; area: string; readme: string; code: string[]; tests: string[] };
export const trekhlebTopics: TrekhlebTopic[] = ${JSON.stringify(trekhlebTopics)};
export type LangSolutions = Partial<Record<"python" | "javascript" | "java" | "cpp", string>>;
export type NeetcodeProblem = { code: string; title: string; pattern: string; difficulty: string; link: string; neetcode150: boolean; blind75: boolean; solutions: LangSolutions };
export const neetcodeProblems: NeetcodeProblem[] = ${JSON.stringify(neetcodeProblems)};
export type DoocsProblem = { num: number; title: string; range: string; solutions: LangSolutions };
export const doocsProblems: DoocsProblem[] = ${JSON.stringify(doocsProblems)};
export const doocsBasicArticles: string[] = ${JSON.stringify(doocsBasic)};
`;
writeFileSync(path.join(root, "src", "app", "collections-data.ts"), body);
console.log(
  Object.entries(files)
    .map(([k, v]) => `${k}: ${v.length}`)
    .join(" · "),
);
console.log(
  `cp articles ${cpArticles.length} · trekhleb topics ${trekhlebTopics.length} · neetcode problems ${neetcodeProblems.length} · doocs slice ${doocsProblems.length} · doocs basic ${doocsBasic.length}`,
);
