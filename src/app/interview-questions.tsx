"use client";
import { ReadingBanner } from "./reading";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Bookmark, Search } from "lucide-react";
import {
  interviewCompanies,
  interviewQuestionFiles,
  interviewQuestionsSha,
  interviewQuestionTotal,
} from "./interview-questions-data.ts";
import { VendoredDocView, type Collection } from "./vendor-md";

const interviewQuestionsCollection: Collection = {
  name: "Interview Questions",
  route: "interview-questions",
  base: "/big-companies-interview-questions/",
  sha: interviewQuestionsSha,
  pinned: "2026-12-27",
  org: "realabbas (big-companies-interview-questions)",
  license:
    "CC0-1.0 — see LICENSE in the vendored tree and THIRD-PARTY-NOTICES.md",
  branch: "master",
  upstream: "https://github.com/realabbas/big-companies-interview-questions",
  files: interviewQuestionFiles,
};

const iqDoc = (path: string) =>
  `#interview-questions/${encodeURIComponent(path)}`;

const SAVED_COMPANIES_KEY = "algoground-companies-saved-v1";

function Index() {
  const [q, setQ] = useState("");
  const [letter, setLetter] = useState("All");
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = JSON.parse(
          localStorage.getItem(SAVED_COMPANIES_KEY) || "[]",
        );
        if (Array.isArray(raw))
          setSaved(raw.filter((v) => typeof v === "string"));
      } catch {
        // Saved companies are a convenience; missing storage is fine.
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const letters = useMemo(() => {
    const set = new Set<string>();
    for (const c of interviewCompanies)
      set.add(c.name.replace(/^[^A-Za-z]+/, "")[0]?.toUpperCase() ?? "#");
    return ["All", ...[...set].sort()];
  }, []);
  function toggleSaved(slug: string) {
    setSaved((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [slug, ...prev];
      try {
        localStorage.setItem(SAVED_COMPANIES_KEY, JSON.stringify(next));
      } catch {
        // See above.
      }
      return next;
    });
  }
  const needle = q.trim().toLowerCase();
  const shown = useMemo(
    () =>
      interviewCompanies.filter((c) => {
        const initial =
          c.name.replace(/^[^A-Za-z]+/, "")[0]?.toUpperCase() ?? "#";
        if (letter !== "All" && initial !== letter) return false;
        if (savedOnly && !saved.includes(c.slug)) return false;
        return (
          !needle ||
          c.name.toLowerCase().includes(needle) ||
          c.slug.includes(needle)
        );
      }),
    [needle, letter, savedOnly, saved],
  );
  return (
    <div className="workspace prep-page">
      <div className="crumb">
        <a href="#path/2">Interview Preparation</a> / Interview questions
      </div>
      <ReadingBanner
        kind="interview-questions"
        title="Interview questions by company"
      />
      <div className="graph-intro">
        <div>
          <small>
            SNAPSHOT · 27 DEC 2026 · {interviewQuestionsSha.slice(0, 10)} ·
            CC0-1.0
          </small>

          <p>
            {interviewCompanies.length} companies with{" "}
            {interviewQuestionTotal.toLocaleString()} curated GeeksforGeeks,
            LeetCode and interview-experience links, collected by realabbas —
            shared under CC0-1.0. These historical reports do not predict future
            interviews.
          </p>
        </div>
        <a
          className="secondary"
          href="https://github.com/realabbas/big-companies-interview-questions"
          target="_blank"
          rel="noreferrer noopener"
        >
          Upstream repository <ArrowUpRight size={15} />
        </a>
      </div>
      <label className="vendor-filter">
        <Search size={16} aria-hidden="true" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter companies — try “amazon”, “goldman”, “tcs”…"
          aria-label="Filter companies"
        />
        <small>
          {shown.length} of {interviewCompanies.length}
        </small>
      </label>
      <div className="companyLetters wrap" role="group" aria-label="Filter by initial letter">
        {letters.map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={letter === l}
            className={letter === l ? "primary companyLetterOn" : "secondary"}
            onClick={() => setLetter(l)}
          >
            {l}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={savedOnly}
          className={savedOnly ? "primary companyLetterOn" : "secondary"}
          onClick={() => setSavedOnly((v) => !v)}
        >
          <Bookmark size={13} aria-hidden="true" /> Saved
          {saved.length > 0 ? ` (${saved.length})` : ""}
        </button>
        {(letter !== "All" || savedOnly || q.trim()) && (
          <button
            type="button"
            className="link"
            onClick={() => {
              setLetter("All");
              setSavedOnly(false);
              setQ("");
            }}
          >
            Reset filters
          </button>
        )}
      </div>
      <div className="prep-specials">
        {shown.map((c) => (
          <div className="prep-row companyRow" key={c.slug}>
            <span className="grow">
              {c.path ? (
                <a href={iqDoc(c.path)}>{c.name}</a>
              ) : (
                <a
                  href={c.externalUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {c.name} <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              )}
            </span>
            <small className="prep-none">{c.questions} links</small>
            <button
              type="button"
              className="companySave"
              aria-pressed={saved.includes(c.slug)}
              aria-label={
                saved.includes(c.slug)
                  ? `Remove ${c.name} from saved companies`
                  : `Save ${c.name}`
              }
              title={saved.includes(c.slug) ? "Remove saved company" : "Save company"}
              onClick={() => toggleSaved(c.slug)}
            >
              <Bookmark size={15} fill={saved.includes(c.slug) ? "currentColor" : "none"} />
            </button>
          </div>
        ))}
        {shown.length === 0 && (
          <p>
            {savedOnly && !saved.length
              ? "No saved companies yet — use the bookmark control on any row."
              : `No companies match${q.trim() ? ` “${q.trim()}”` : ""}${letter !== "All" ? ` under “${letter}”` : ""}.`}
          </p>
        )}
      </div>
      <p className="help">
        Content from{" "}
        <a href="https://github.com/realabbas/big-companies-interview-questions">
          realabbas/big-companies-interview-questions
        </a>
        , CC0-1.0, pinned at <code>{interviewQuestionsSha.slice(0, 10)}</code>.
        Link counts are the list items present in each vendored file; the
        upstream README&rsquo;s larger numbers count GeeksforGeeks tag pages,
        not file contents. Links open external sites. See
        THIRD-PARTY-NOTICES.md.
      </p>
    </div>
  );
}

export default function InterviewQuestionsDoc({ doc }: { doc: string | null }) {
  if (!doc) return <Index />;
  return (
    <VendoredDocView
      key={doc}
      collection={interviewQuestionsCollection}
      path={doc}
    />
  );
}
