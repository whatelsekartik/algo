"use client";
import { ReadingBanner } from "./reading";
import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { prepManifest, prepManifestSha } from "./prep-manifest.ts";
import {
  prepSeriesMeta,
  prepTrackSections,
  prepDsaSpecials,
  prepInterviews,
  prepResourceGroups,
  prepQuant,
  prepDoc,
} from "./prep-series-data.ts";
import { VendoredDocView, baseOf, extOf, type Collection } from "./vendor-md";

const prepCollection: Collection = {
  name: "SDE Intern Prep Series",
  route: "prep",
  base: "/intern-prep-series-25/",
  sha: prepManifestSha,
  pinned: "2026-12-27",
  org: "DevClub, IIT Delhi",
  license: "no upstream license — see THIRD-PARTY-NOTICES.md",
  branch: "main",
  upstream: prepSeriesMeta.repo,
  files: prepManifest,
};
function IndexView() {
  const groups = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const f of prepManifest) {
      const key = f.startsWith("Daily Resources/")
        ? f.split("/").slice(0, 2).join("/")
        : f.split("/")[0];
      const arr = m.get(key);
      if (arr) arr.push(f);
      else m.set(key, [f]);
    }
    return [...m.entries()].sort(([a], [b]) =>
      a.localeCompare(b, undefined, { numeric: true }),
    );
  }, []);
  return (
    <div className="workspace prep-page">
      <div className="crumb">
        <a href="#path/3">Competitive programming</a> / SDE Intern Prep Series
      </div>
      <ReadingBanner kind="prep" title="SDE Intern Prep Series" />
      <div className="graph-intro">
        <div>
          <small>SNAPSHOT · 27 DEC 2026 · {prepManifestSha.slice(0, 10)}</small>

          <p>
            The 40-day internship preparation series published by DevClub, IIT
            Delhi — daily CS-fundamentals readings, a DSA problem of the day
            with C++ and Python solutions, daily quant puzzles and first-hand
            interview write-ups. This workspace carries a pinned, read-only
            snapshot of the original material; upstream carries no license, so
            see THIRD-PARTY-NOTICES.md for provenance and attribution.
          </p>
        </div>
        <a
          className="secondary"
          href={prepSeriesMeta.repo}
          target="_blank"
          rel="noreferrer noopener"
        >
          Upstream repository <ArrowUpRight size={15} />
        </a>
      </div>

      <h2>The 40-day CS-fundamentals track</h2>
      <p>
        Topic labels match the upstream day index. Every reading opens inside
        this workspace.
      </p>
      {prepTrackSections.map((section) => (
        <div className="prep-track-section" key={section.id}>
          <h3 className="prep-track-title">{section.title}</h3>
          <p className="help">{section.blurb}</p>
          <ol className="prep-days">
            {section.days.map((d) => (
              <li key={d.day}>
                <a href={d.href}>
                  <span className="prep-day">Day {d.day}</span>
                  <span>{d.topic}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      ))}

      <h2>DSA problem of the day</h2>
      <p>
        Notes and published solutions, vendored. Expand a row to reach each
        solution file.
      </p>
      <div className="prep-specials">
        {prepDsaSpecials.map((s) => (
          <div className="prep-row" key={s.notesHref}>
            <span className="grow">
              <a href={s.notesHref}>
                Day {s.day} · {s.topic}
              </a>
            </span>
            {s.solutions.length > 0 ? (
              <details className="prep-solutions-details">
                <summary>
                  {s.solutions.length} solution files
                  {s.solvedProblems ? ` · ${s.solvedProblems} problems` : ""}
                </summary>
                <ul>
                  {s.solutions.map((f) => (
                    <li key={f}>
                      <a href={prepDoc(f)}>
                        {baseOf(f).replace(/\.[a-z0-9]+$/i, "")}{" "}
                        <small>{extOf(f)}</small>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <small className="prep-none">no solutions published</small>
            )}
          </div>
        ))}
      </div>

      <h2>Quant puzzles</h2>
      <p>
        {prepQuant.blurb} Each day folder pairs a puzzle with its solution — use
        the file browser below or jump in from any day in the 40-day track.
      </p>

      <h2>Interview experiences</h2>
      <p>
        First-hand write-ups collected upstream, attributed to their authors.
        Quant firms are heavily represented alongside big tech, consulting and
        core-sector roles.
      </p>
      <ul className="prep-grid">
        {prepInterviews.map((entry) => (
          <li key={entry.href}>
            <a href={entry.href}>
              <span className="prep-org">{entry.org}</span>
              <span className="prep-role">{entry.role}</span>
              <small>by {entry.author}</small>
            </a>
          </li>
        ))}
      </ul>

      <h2>Further practice sources</h2>
      <p>These stay external; only the inline snapshot was vendored.</p>
      {prepResourceGroups.map((group) => (
        <div className="prep-group" key={group.id}>
          <h3 className="prep-track-title">{group.title}</h3>
          <ul className="prep-grid">
            {group.resources.map((r) => (
              <li key={r.href}>
                <a href={r.href} target="_blank" rel="noreferrer noopener">
                  <span className="prep-org">{r.label}</span>
                  <small>{r.note}</small>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <h2>Every vendored file</h2>
      <details className="prep-details">
        <summary>
          Browse the complete snapshot ({prepManifest.length} files)
        </summary>
        {groups.map(([group, files]) => (
          <div className="prep-track-section" key={group}>
            <h3 className="prep-track-title">{group}</h3>
            <ul className="prep-file-list">
              {files.map((f) => (
                <li key={f}>
                  <a href={prepDoc(f)}>
                    {baseOf(f).replace(/\.[a-z0-9]+$/i, "")}{" "}
                    <small>{extOf(f)}</small>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </details>
      <p className="help">
        Snapshot of {prepSeriesMeta.name} by {prepSeriesMeta.org}, pinned{" "}
        {prepSeriesMeta.pinned} at <code>{prepManifestSha}</code>. Content © its
        authors; upstream carries no license. See THIRD-PARTY-NOTICES.md for the
        full notice. The upstream README and its chat invite were not vendored.
      </p>
    </div>
  );
}

export default function PrepDoc({ doc }: { doc: string | null }) {
  if (!doc) return <IndexView />;
  return <VendoredDocView key={doc} collection={prepCollection} path={doc} />;
}
