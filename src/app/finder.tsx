"use client";
import { useState } from "react";
import { Search, X, ChevronRight } from "lucide-react";
import { patterns } from "./pattern-content";
import { course, paths, groups } from "./course";
import { languageTopics, languageNames } from "./language-content";
import { focusLessons } from "./language-focus-content";
import { interviewCompanies } from "./interview-questions-data";
import { cheatsheets } from "./cheatsheets-data";
import { program } from "./programs";
import { allExperiments as experiments } from "./studio/registry";
import { destinations } from "./search-index";
import { prepTrackSections, prepInterviews } from "./prep-series-data";
import {
  cpArticles,
  doocsProblems,
  neetcodeProblems,
  trekhlebTopics,
} from "./collections-data";
type Entry = {
  name: string;
  kind: string;
  url: string;
  body: string;
  lang?: number;
};
const index: Entry[] = [];
function add(
  kind: string,
  name: string,
  url: string,
  body = "",
  lang?: number,
) {
  index.push({ kind, name, url, body, lang });
}
for (const x of course) {
  add(
    "Lesson",
    x.name,
    "lesson/" + x.id,
    [
      x.intro,
      x.deep,
      groups[x.group],
      ...[0, 1, 2, 3].map((i) => program(x.id, i, [], 0)),
    ].join(" "),
  );
  add("Problem", x.name, "solve/" + x.id, x.problem);
}
for (const x of experiments)
  add(
    "Lab",
    x.name,
    "studio/" + x.id,
    [x.category, x.description, x.mechanics, x.code].join(" "),
  );
for (const x of experiments)
  add("Problem", x.name, "challenge/" + x.id, x.category + " " + x.description);
for (const x of destinations) add("Guide", x.name, x.id, x.keywords);
for (const p of patterns)
  add("Pattern", p.name, "patterns/" + p.id, p.mechanism + " " + p.signal);
Object.keys(paths).forEach((x, i) => add("Path", x, "path/" + i));
for (const t of languageTopics)
  add(
    "Language",
    t.title,
    "languages/" + t.id,
    t.explanation + " " + Object.values(t.code).join(" "),
  );
languageNames.forEach((l, i) =>
  focusLessons[l].forEach((t) =>
    add(
      "Language",
      l + " · " + t.title,
      "language-focus/" + t.id,
      t.explanation + " " + t.code,
      i,
    ),
  ),
);
for (const sheet of cheatsheets)
  add(
    "Reference",
    sheet.title,
    "cheatsheets/" + encodeURIComponent(sheet.slug + ".md"),
    sheet.tags.join(" "),
  );
for (const company of interviewCompanies)
  if (company.path)
    add(
      "Company",
      company.name,
      "interview-questions/" + encodeURIComponent(company.path),
    );
for (const section of prepTrackSections)
  for (const d of section.days)
    add("Reading", d.topic, d.href.slice(1), section.title);
for (const i of prepInterviews)
  add("Reading", i.org + " · " + i.role, i.href.slice(1), i.author);
for (const a of cpArticles)
  add(
    "Article",
    a.title,
    "cp-algorithms/" + encodeURIComponent(a.path),
    a.section,
  );
for (const t of trekhlebTopics)
  add(
    "Article",
    t.title,
    "trekhleb/" + encodeURIComponent(t.readme),
    t.area + " javascript algorithms trekhleb",
  );
for (const p of neetcodeProblems)
  add(
    "Solution",
    p.code.slice(0, 4) + " " + p.title,
    "neetcode",
    p.pattern + " " + p.difficulty + " neetcode leetcode solution",
  );
for (const p of doocsProblems)
  add(
    "Solution",
    String(p.num).padStart(4, "0") + " " + p.title,
    "doocs",
    "doocs leetcode solution cc-by-sa",
  );
export default function Finder({
  close,
  go,
  save,
}: {
  close: () => void;
  go: (id: string) => void;
  save: (k: string, v: string) => void;
}) {
  const [query, set] = useState(""),
    [kind, filter] = useState("All"),
    [limit, more] = useState(40),
    [pos, select] = useState(0);
  const q = query.toLowerCase().trim(),
    terms = q.split(/\s+/);
  const results = index
    .filter((e) => kind === "All" || e.kind === kind)
    .map((e) => {
      const title = e.name.toLowerCase();
      const score =
        title === q
          ? 5
          : title.startsWith(q)
            ? 4
            : title.includes(q)
              ? 3
              : terms.every((x) =>
                    (title + " " + e.body).toLowerCase().includes(x),
                  )
                ? 1
                : 0;
      return { e, score };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score);
  function open(e: Entry) {
    if (e.lang !== undefined) save("lang", String(e.lang));
    go(e.url);
  }
  return (
    <section
      className="panel modal"
      role="dialog"
      aria-label="Search"
      aria-modal="true"
    >
      <div className="row inset">
        <Search />
        <input
          autoFocus
          aria-label="Search everything"
          placeholder="Search topics, code, problems…"
          value={query}
          onChange={(e) => {
            set(e.target.value);
            select(0);
            more(40);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[pos]) open(results[pos].e);
            if (["ArrowDown", "ArrowUp"].includes(e.key)) {
              e.preventDefault();
              const i = Math.max(
                0,
                Math.min(
                  results.length - 1,
                  limit - 1,
                  pos + (e.key === "ArrowUp" ? -1 : 1),
                ),
              );
              select(i);
              document
                .getElementById("match" + i)
                ?.scrollIntoView({ block: "nearest" });
            }
          }}
        />
        <button title="Close" onClick={close}>
          <X />
        </button>
      </div>
      <div className="wrap inset">
        <select
          aria-label="Filter results"
          value={kind}
          onChange={(e) => {
            filter(e.target.value);
            select(0);
            more(40);
          }}
        >
          {["All", ...new Set(index.map((e) => e.kind))].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <small>{results.length} matches</small>
      </div>
      <div className="list">
        {results.slice(0, limit).map(({ e }, i) => (
          <a
            id={"match" + i}
            className={pos === i ? "lit" : ""}
            key={e.url + i}
            href={"#" + e.url}
            onClick={(ev) => {
              ev.preventDefault();
              open(e);
            }}
          >
            <span className="grow">{e.name}</span>
            <small>{e.kind}</small>
            <ChevronRight />
          </a>
        ))}
        {limit < results.length && (
          <button className="secondary" onClick={() => more(limit + 40)}>
            Show more
          </button>
        )}
        {!results.length && (
          <p>No matches. Try fewer terms or clear the filter.</p>
        )}
      </div>
    </section>
  );
}
