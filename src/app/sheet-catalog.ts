import { cheatsheets, type Cheatsheet } from "./cheatsheets-data.ts";
import { externalCheatsheets } from "./cheatsheets-external-data.ts";

// Editorial order for students. Keep this stable when the source indexes change.
export const topSlugs = `
python javascript cpp java git sql typescript bash regexp vscode
react html css nodejs docker postgresql mysql markdown vim linux
js-array es6 js-fetch js-date promise express npm package-json yarn webpack
css-flexbox css-grid css-tricks html-input html-meta emmet sass bootstrap vue react-router
redux jest jquery lodash graphql rest-api http-status curl httpie yaml
git-branch git-log git-log-format git-revisions git-tricks gh-pages git-extras semver editorconfig makefile
grep find sed sh-pipes tar tmux zsh command_line man cron
docker-compose dockerfile awscli firebase heroku ansible ubuntu homebrew rsync scp
go kotlin lua ruby rails elixir csharp7 c_preprocessor perl-pie jinja
nodejs-fs nodejs-path nodejs-process nodejs-stream nodejs-assert sql-join postgresql-json xpath web-workers ffmpeg
`
  .trim()
  .split(/\s+/);
const originals: Cheatsheet[] = [
  {
    slug: "cpp",
    title: "C++",
    category: "C-like",
    tags: ["cpp", "stl", "vector"],
  },
  {
    slug: "java",
    title: "Java",
    category: "Java",
    tags: ["collections", "jvm"],
  },
  {
    slug: "javascript",
    title: "JavaScript",
    category: "JavaScript",
    tags: ["js", "map", "async"],
  },
  {
    slug: "git",
    title: "Git",
    category: "Git",
    tags: ["commit", "branch", "merge"],
  },
  {
    slug: "sql",
    title: "SQL",
    category: "Databases",
    tags: ["query", "join", "select"],
  },
];
export const originalSlugs = new Set(originals.map((s) => s.slug));
export const localPath = (slug: string) =>
  (originalSlugs.has(slug) ? "study-sheets/" : "cheatsheets/") + slug + ".md";

export type Sheet = Cheatsheet & { live?: string; alternate?: string };
const bySlug = new Map<string, Sheet>();
for (const sheet of externalCheatsheets) {
  bySlug.set(sheet.slug, { ...sheet, live: sheet.url });
}
for (const sheet of [...cheatsheets, ...originals])
  bySlug.set(sheet.slug, { ...sheet, alternate: bySlug.get(sheet.slug)?.live });
export const sheetsBySlug: ReadonlyMap<string, Sheet> = bySlug;
const rank = new Map(topSlugs.map((slug, i) => [slug, i]));
export const catalog = [...bySlug.values()].sort(
  (a, b) =>
    (rank.get(a.slug) ?? topSlugs.length) -
      (rank.get(b.slug) ?? topSlugs.length) ||
    a.title.localeCompare(b.title, "en", { sensitivity: "base" }),
);
export const categories = [...new Set(catalog.map((s) => s.category))].sort();
export const sheetLink = (slug: string) =>
  "#cheatsheets/" + encodeURIComponent(slug + ".md");

export function filterSheets(
  query: string,
  category: string,
  pins: string[] | null,
) {
  const q = query.trim().toLowerCase();
  const terms = q.split(/\s+/);
  const matches = catalog.filter((s) => {
    if (
      (category && s.category !== category) ||
      (pins && !pins.includes(s.slug))
    )
      return false;
    const body = [s.slug, s.title, s.category, ...s.tags]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => body.includes(term));
  });
  if (q) {
    const score = (s: Sheet) =>
      s.slug === q || s.title.toLowerCase() === q
        ? 0
        : s.title.toLowerCase().startsWith(q)
          ? 1
          : 2;
    matches.sort((a, b) => score(a) - score(b));
  }
  return matches;
}
