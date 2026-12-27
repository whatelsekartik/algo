"use client";
import { ReadingBanner } from "./reading";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import {
  cheatsheets,
  cheatsheetFiles,
  cheatsheetsSha,
} from "./cheatsheets-data.ts";
import { VendoredDocView, type Collection } from "./vendor-md";

const cheatsheetsCollection: Collection = {
  name: "Cheat Sheets",
  route: "cheatsheets",
  base: "/cheatsheets/",
  sha: cheatsheetsSha,
  pinned: "2026-12-27",
  org: "Fechin (cheatsheets.zip)",
  license:
    "GPL-3.0 — see LICENSE in the vendored tree and THIRD-PARTY-NOTICES.md",
  branch: "main",
  upstream: "https://github.com/Fechin/reference",
  files: cheatsheetFiles,
};

const csDoc = (file: string) => `#cheatsheets/${encodeURIComponent(file)}`;

function Index() {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = useMemo(
    () =>
      needle
        ? cheatsheets.filter((s) =>
            `${s.title} ${s.category} ${s.tags.join(" ")} ${s.slug}`
              .toLowerCase()
              .includes(needle),
          )
        : cheatsheets,
    [needle],
  );
  const byCategory = useMemo(() => {
    const m = new Map<string, typeof cheatsheets>();
    for (const s of shown) {
      const arr = m.get(s.category);
      if (arr) arr.push(s);
      else m.set(s.category, [s]);
    }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [shown]);
  return (
    <div className="workspace prep-page">
      <div className="crumb">
        <a href="#path/3">Competitive programming</a> / Cheat Sheets
      </div>
      <ReadingBanner kind="cheatsheets" title="Cheat Sheets" />
      <div className="graph-intro">
        <div>
          <small>
            SNAPSHOT · 27 DEC 2026 · {cheatsheetsSha.slice(0, 10)} · GPL-3.0
          </small>

          <p>
            {cheatsheets.length} one-page references for developers — keyboard
            shortcuts, shell and tooling, languages, databases and more —
            mirrored from cheatsheets.zip (GPL-3.0) at a pinned revision. Every
            sheet opens inside this workspace.
          </p>
        </div>
        <a
          className="secondary"
          href="https://github.com/Fechin/reference"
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
          placeholder="Filter sheets — try “git”, “shortcut”, “regex”…"
          aria-label="Filter cheat sheets"
        />
        <small>
          {shown.length} of {cheatsheets.length}
        </small>
      </label>
      {byCategory.map(([category, sheets]) => (
        <section key={category}>
          <h2 className="prep-track-title vendor-category">
            {category} <small>{sheets.length}</small>
          </h2>
          <ul className="prep-grid">
            {sheets.map((s) => (
              <li key={s.slug}>
                <a href={csDoc(s.slug + ".md")}>
                  <span className="prep-org">{s.title}</span>
                  {s.tags.length > 0 && (
                    <small>{s.tags.slice(0, 4).join(" · ")}</small>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {shown.length === 0 && <p>No sheets match “{q.trim()}”.</p>}
      <p className="help">
        Content from{" "}
        <a href="https://github.com/Fechin/reference">Fechin/reference</a>{" "}
        (cheatsheets.zip), GPL-3.0, pinned at{" "}
        <code>{cheatsheetsSha.slice(0, 10)}</code>. Hexo layout annotations are
        stripped at render time only; the vendored files on disk are unmodified.
        See THIRD-PARTY-NOTICES.md. Content © its contributors.
      </p>
    </div>
  );
}

export default function CheatsheetsDoc({ doc }: { doc: string | null }) {
  if (!doc) return <Index />;
  return (
    <VendoredDocView key={doc} collection={cheatsheetsCollection} path={doc} />
  );
}
