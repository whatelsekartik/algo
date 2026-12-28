// Regenerates the generated data modules for the vendored collections:
//   src/app/interview-questions-data.ts    from public/big-companies-interview-questions/
// Pinned upstream revisions are recorded here and in THIRD-PARTY-NOTICES.md —
// bump both together when re-vendoring.
import { readFileSync, readdirSync, writeFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const yaml = (await import("yaml")).default;

export const pins = {
  interviewQuestions: "c9af2abbab547fa0c66c88ff420fb7371ceeb68b",
};

const pinned = (name, sha) =>
  `/** Generated from the vendored snapshot — pinned upstream revision ${sha}.
 * Do not edit by hand. Regenerate with: node scripts/gen-vendor-data.mjs
 * Source: public/${name}/ (see THIRD-PARTY-NOTICES.md).
 */\n`;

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
