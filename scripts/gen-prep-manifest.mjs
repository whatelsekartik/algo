// Regenerates src/app/prep-manifest.ts from public/intern-prep-series-25/.
// Run after re-vendoring the upstream snapshot; keep the pinned SHA in sync
// with THIRD-PARTY-NOTICES.md when the snapshot changes.
import { readdirSync, writeFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const vendored = path.join(root, "public", "intern-prep-series-25");
const sha = process.argv[2] ?? "b43cf4e4b51afc91ce58b867f277264208d9b869";

const files = [];
(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(path.relative(vendored, full).split(path.sep).join("/"));
  }
})(vendored);
files.sort();
if (files.length === 0) throw new Error("vendored tree is empty — refusing to write an empty manifest");

const header = `/** Generated file manifest of the vendored Intern-Prep-Series-25 snapshot.
 * Pinned upstream revision ${sha}. Regenerate with:
 *   node scripts/gen-prep-manifest.mjs <upstream-sha>
 */
`;
const out = `${header}export const prepManifestSha = ${JSON.stringify(sha)};
export const prepManifest: string[] = ${JSON.stringify(files)};
`;
writeFileSync(path.join(root, "src", "app", "prep-manifest.ts"), out);
console.log(`wrote src/app/prep-manifest.ts with ${files.length} files (pinned ${sha})`);
