"use client";
import { ReadingBanner } from "./reading";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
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

function Index() {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = useMemo(
    () =>
      needle
        ? interviewCompanies.filter(
            (c) =>
              c.name.toLowerCase().includes(needle) || c.slug.includes(needle),
          )
        : interviewCompanies,
    [needle],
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
      <div className="prep-specials">
        {shown.map((c) => (
          <div className="prep-row" key={c.slug}>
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
          </div>
        ))}
        {shown.length === 0 && <p>No companies match “{q.trim()}”.</p>}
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
