"use client";
import { ReadingBanner } from "./reading";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Bookmark, Building2, Search } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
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
      {/* Scroll-area explorer (adapted from the shadcnspace file explorer):
          companies take the file rows, link counts take the size badges,
          and availability takes the modified column. */}
      <div className="w-full overflow-hidden rounded-xl border shadow-sm companyExplorer">
        <div className="bg-muted/40 flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Companies</p>
            <p className="text-muted-foreground text-xs">
              {shown.length} of {interviewCompanies.length} shown
            </p>
          </div>
          <Badge variant="outline" className="text-[10px]">
            CC0-1.0
          </Badge>
        </div>
        <ScrollArea className="h-[min(460px,62vh)] w-full">
          <div className="bg-background/90 text-muted-foreground sticky top-0 z-10 grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 border-b px-4 py-1.5 text-xs font-medium uppercase tracking-wider backdrop-blur-sm">
            <span>Company</span>
            <span className="w-20 text-center">Links</span>
            <span className="hidden w-28 text-right sm:block">Source</span>
            <span className="w-8 text-center">Save</span>
          </div>
          <div className="px-2 py-1">
            {shown.map((c, index) => {
              const isSaved = saved.includes(c.slug);
              return (
                <div key={c.slug}>
                  <div className="hover:bg-muted group grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 rounded-lg px-2 py-2 transition-colors">
                    {c.path ? (
                      <a
                        href={iqDoc(c.path)}
                        className="flex min-w-0 items-center gap-2.5"
                      >
                        <Building2 className="size-4 shrink-0 text-primary" />
                        <span className="min-w-0 truncate text-sm font-medium">
                          {c.name}
                        </span>
                        {isSaved && (
                          <Badge
                            variant="outline"
                            className="text-primary border-primary/30 hidden shrink-0 text-[10px] sm:inline-flex"
                          >
                            saved
                          </Badge>
                        )}
                      </a>
                    ) : (
                      <a
                        href={c.externalUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="flex min-w-0 items-center gap-2.5"
                      >
                        <Building2 className="text-muted-foreground size-4 shrink-0" />
                        <span className="min-w-0 truncate text-sm font-medium">
                          {c.name}
                        </span>
                        <ArrowUpRight
                          size={13}
                          aria-hidden="true"
                          className="text-muted-foreground shrink-0"
                        />
                        {isSaved && (
                          <Badge
                            variant="outline"
                            className="text-primary border-primary/30 hidden shrink-0 text-[10px] sm:inline-flex"
                          >
                            saved
                          </Badge>
                        )}
                      </a>
                    )}
                    <div className="w-20 text-center">
                      <Badge variant="secondary" className="text-[10px]">
                        {c.questions} links
                      </Badge>
                    </div>
                    <span className="text-muted-foreground hidden w-28 shrink-0 text-right text-xs sm:block">
                      {c.path ? "In Algoground" : "External"}
                    </span>
                    <button
                      type="button"
                      className="companySave"
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved
                          ? `Remove ${c.name} from saved companies`
                          : `Save ${c.name}`
                      }
                      title={isSaved ? "Remove saved company" : "Save company"}
                      onClick={() => toggleSaved(c.slug)}
                    >
                      <Bookmark
                        size={15}
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                  {index < shown.length - 1 && (
                    <div className="bg-border/50 mx-2 h-px" />
                  )}
                </div>
              );
            })}
            {shown.length === 0 && (
              <p className="text-muted-foreground px-3 py-6 text-center text-sm">
                {savedOnly && !saved.length
                  ? "No saved companies yet — use the bookmark control on any row."
                  : `No companies match${q.trim() ? ` “${q.trim()}”` : ""}${letter !== "All" ? ` under “${letter}”` : ""}.`}
              </p>
            )}
          </div>
        </ScrollArea>
        <div className="bg-muted/40 text-muted-foreground flex items-center justify-between border-t px-4 py-2 text-xs">
          <span>realabbas · pinned 27 Dec 2026</span>
          <span>Historical reports — not predictions</span>
        </div>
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
