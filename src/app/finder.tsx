"use client";
import { Fragment, useEffect, useState } from "react";
import { Search, X, ChevronRight, Clock3 } from "lucide-react";
import { courses } from "./courses/catalog";
import { pathTo } from "./courses/progress";
import { patterns } from "./pattern-content";
import { course, paths, groups } from "./course";
import { languageTopics, languageNames } from "./language-content";
import { focusLessons } from "./language-focus-content";
import { interviewCompanies } from "./interview-questions-data";
import { catalog, sheetLink } from "./sheet-catalog";
import { program } from "./programs";
import { allExperiments as experiments } from "./studio/registry";
import { destinations } from "./search-index";
import { neetcodeProblems, trekhlebTopics } from "./collections-data";

const RECENT_SEARCH_KEY = "algoground-search-recent-v1";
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
import problems from "./hundred/list.json";
import { topics } from "./hundred/model";
add("Practice", "Top 100", "hundred", "interview coding problems");
for (const p of problems)
  add("Practice problem", p.title, "hundred/" + p.id, "Top 100 " + topics[p.group][0] + " " + p.level);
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
  add("Practice problem", x.name, "solve/" + x.id, x.problem);
}
for (const c of courses)
  add(
    "Course",
    c.title,
    pathTo(c).slice(1),
    [c.subject, c.level, c.outcome, ...c.steps.map((s) => s.title + " " + s.goal)].join(" "),
  );
for (const x of experiments)
  add(
    "Visual Lab",
    x.name,
    "studio/" + x.id,
    [x.category, x.description, x.mechanics, x.code].join(" "),
  );
for (const x of experiments)
  add("Coding challenge", x.name, "challenge/" + x.id, x.category + " " + x.description);
for (const x of destinations) add("Guide", x.name, x.id, x.keywords);
for (const p of patterns)
  add("Pattern", p.name, "patterns/" + p.id, p.mechanism + " " + p.signal);
Object.keys(paths).forEach((x, i) => add("Study plan", x, "path/" + i));
for (const t of languageTopics)
  add(
    "Language workshop",
    t.title,
    "languages/" + t.id,
    t.explanation + " " + Object.values(t.code).join(" "),
  );
languageNames.forEach((l, i) =>
  focusLessons[l].forEach((t) =>
    add(
      "Language workshop",
      l + " · " + t.title,
      "language-focus/" + t.id,
      t.explanation + " " + t.code,
      i,
    ),
  ),
);
for (const sheet of catalog)
  add(
    "Reference",
    sheet.title,
    sheetLink(sheet.slug).slice(1),
    [sheet.slug,sheet.category,...sheet.tags].join(" "),
  );
for (const company of interviewCompanies)
  if (company.path)
    add(
      "Company",
      company.name,
      "interview-questions/" + encodeURIComponent(company.path),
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
    "Reference solution",
    p.code.slice(0, 4) + " " + p.title,
    "neetcode",
    p.pattern + " " + p.difficulty + " neetcode leetcode solution",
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
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = JSON.parse(
          localStorage.getItem(RECENT_SEARCH_KEY) || "[]",
        );
        if (Array.isArray(raw))
          setRecent(raw.filter((v) => typeof v === "string"));
      } catch {
        // Recent searches are a convenience; unavailable storage is fine.
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const q = query.toLowerCase().trim(),
    terms = q.split(/\s+/);
  // Results are grouped by resource type so that e.g. “Binary Search” shows
  // the lesson, the visualization and the practice problem as distinct
  // destinations instead of near-identical rows. Within a group, exact and
  // prefix title matches rank first.
  const KIND_ORDER = [
    "Course",
    "Lesson",
    "Visual Lab",
    "Practice",
    "Practice problem",
    "Coding challenge",
    "Pattern",
    "Language workshop",
    "Guide",
    "Reference",
    "Company",
    "Article",
    "Reference solution",
    "Study plan",
  ];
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
    .sort((a, b) => {
      const ka = KIND_ORDER.indexOf(a.e.kind);
      const kb = KIND_ORDER.indexOf(b.e.kind);
      const oa = ka === -1 ? KIND_ORDER.length : ka;
      const ob = kb === -1 ? KIND_ORDER.length : kb;
      return oa - ob || b.score - a.score;
    });
  function open(e: Entry) {
    if (e.lang !== undefined) save("lang", String(e.lang));
    const term = query.trim();
    if (term) {
      try {
        const next = [
          term,
          ...recent.filter((r) => r.toLowerCase() !== term.toLowerCase()),
        ].slice(0, 6);
        localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
      } catch {
        // See above.
      }
    }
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
      {!q && recent.length > 0 && (
        <div className="wrap inset finderRecent">
          <small>
            <Clock3 size={13} aria-hidden="true" /> Recent
          </small>
          {recent.map((r) => (
            <button
              key={r}
              type="button"
              className="secondary finderRecentChip"
              onClick={() => {
                set(r);
                select(0);
                more(40);
              }}
            >
              {r}
            </button>
          ))}
        </div>
      )}
      <div className="list">
        {results.slice(0, limit).map(({ e }, i) => (
          <Fragment key={e.url + i}>
            {(i === 0 || results[i - 1].e.kind !== e.kind) && (
              <h3 className="finderGroup">
                {e.kind}
                {kind === "All"
                  ? ` · ${results.filter((x) => x.e.kind === e.kind).length}`
                  : ""}
              </h3>
            )}
            <a
              id={"match" + i}
              className={pos === i ? "lit" : ""}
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
          </Fragment>
        ))}
        {limit < results.length && (
          <button className="secondary" onClick={() => more(limit + 40)}>
            Show more
          </button>
        )}
        {!results.length && q && (
          <div className="finderEmpty">
            <p>
              No matches for “{query.trim()}”
              {kind !== "All" ? ` in ${kind}` : ""}.
            </p>
            <p className="help">
              Try fewer terms, a different spelling, or clear the type filter
              to search lessons, visualizations, problems and references
              together.
            </p>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                set("");
                filter("All");
                select(0);
                more(40);
              }}
            >
              Clear search and filters
            </button>
          </div>
        )}
        {!results.length && !q && (
          <p>
            Start typing to search courses, lessons, visualizations, practice
            problems, cheat sheets and references at once.
          </p>
        )}
      </div>
    </section>
  );
}
