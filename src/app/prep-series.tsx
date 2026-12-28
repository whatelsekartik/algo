"use client";
import { ReadingBanner } from "./reading";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import {
  prepSeriesMeta,
  prepTrackSections,
  prepDsaSpecials,
  prepInterviews,
  prepResourceGroups,
  prepQuant,
  prepDoc,
} from "./prep-series-data.ts";

function Source() {
  return (
    <p className="help">
      Vendored snapshot of{" "}
      <a href={prepSeriesMeta.repo}>{prepSeriesMeta.name}</a> by{" "}
      {prepSeriesMeta.org}, pinned at{" "}
      <code>{prepSeriesMeta.sha.slice(0, 10)}</code> (see
      THIRD-PARTY-NOTICES.md). {prepSeriesMeta.note}{" "}
      <a href="#prep">Browse the full series in-app →</a>
    </p>
  );
}

/** Extends the Interview Preparation path with the upstream collection of first-hand interview write-ups. */
export function PrepSeriesInterviews() {
  return (
    <div className="prep">
      <ReadingBanner kind="interview-questions" title="Interview experiences" />
      <h2>
        Interview experiences{" "}
        <small>SDE Intern Prep Series · DevClub, IIT Delhi</small>
      </h2>
      <p>
        DevClub, IIT Delhi collected first-hand internship interview write-ups
        across quantitative trading, big tech, consulting and core sector roles.
        Quant firms are heavily represented. The links below open the vendored
        copies in this workspace, attributed to their authors.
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
      <div className="wrap tracks">
        <a className="secondary" href="#prep">
          Open the full series <ArrowUpRight size={15} />
        </a>
        <a className="secondary" href="#interview-questions">
          Company question bank (365 companies) <ArrowUpRight size={15} />
        </a>
      </div>
      <Source />
    </div>
  );
}

/** Extends the Competitive Programming path with the upstream daily track, DSA specials and curated sources. */
export function PrepSeriesTrack() {
  return (
    <div className="prep">
      <ReadingBanner kind="prep" title="40 days of practice" />
      <h2>
        SDE Intern Prep Series 2025 <small>40 days · DevClub, IIT Delhi</small>
      </h2>
      <p>
        A public summer series pairing a short daily CS-fundamentals reading
        with a DSA problem of the day and a quant puzzle. This workspace carries
        the full series as a pinned vendored snapshot — every reading, puzzle
        and solution opens in-app.
      </p>

      <h3>DSA problem-of-the-day track</h3>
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
                  Solutions
                  {s.solvedProblems
                    ? ` (${s.solvedProblems} problems, C++ & Python)`
                    : ""}
                </summary>
                <ul>
                  {s.solutions.map((f) => (
                    <li key={f}>
                      <a href={prepDoc(f)}>{f.split("/").pop()}</a>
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

      <h3>CS fundamentals: the 40-day track</h3>
      <details className="prep-details">
        <summary>
          Browse the 40-day index (9 sections){" "}
          <ChevronRight size={14} aria-hidden="true" />
        </summary>
        <p className="help">
          Topic labels match the upstream day index; each link opens the
          vendored reading in this workspace.{" "}
          <a href="#prep">Open the series browser →</a>
        </p>
        {prepTrackSections.map((section) => (
          <div className="prep-track-section" key={section.id}>
            <h4>{section.title}</h4>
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
      </details>

      <h3>Quant puzzles</h3>
      <p>
        {prepQuant.blurb}{" "}
        <a className="link" href="#prep">
          Browse the vendored days →
        </a>
      </p>

      <h3>Cheat sheets</h3>
      <p>
        217 one-page developer references vendored from cheatsheets.zip
        (GPL-3.0) — shell, Git, Docker, languages, shortcuts —{" "}
        <a className="link" href="#cheatsheets">
          browse them in-app →
        </a>
      </p>

      <h3>Curated sources</h3>
      {prepResourceGroups.map((group) => (
        <div className="prep-group" key={group.id}>
          <h4>{group.title}</h4>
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
      <Source />
    </div>
  );
}
