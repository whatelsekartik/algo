"use client";
import { Dependencies } from "./progression";
import { useState } from "react";
import { conceptGroups } from "./concept-map-data";
export default function ConceptMap() {
  const [selected, setSelected] = useState(conceptGroups[0].id);
  const group =
    conceptGroups.find((g) => g.id === selected) ?? conceptGroups[0];
  return (
    <div className="workspace concept-page">
      <div className="crumb">
        <a href="#learn">Curriculum</a> / Concept map
      </div>
      <div className="graph-intro">
        <div>
          <small>DISCOVERY / CONCEPT MAP</small>
          <h1>See how ideas connect.</h1>
          <p>
            Explore suggested connections among existing lessons, reference
            visualizers and practice. These are study routes, not mandatory
            prerequisites.
          </p>
        </div>
        <a className="secondary" href="#learn">
          All curriculum →
        </a>
      </div>
      <Dependencies />
      <nav aria-label="Concept map topics" className="concept-topics">
        {conceptGroups.map((g) => (
          <button
            key={g.id}
            className={selected === g.id ? "primary" : "secondary"}
            aria-pressed={selected === g.id}
            onClick={() => setSelected(g.id)}
          >
            {g.title}
          </button>
        ))}
      </nav>
      <section
        className="panel concept-section"
        aria-labelledby="concept-title"
      >
        <small>SELECTED TOPIC</small>
        <h2 id="concept-title">{group.title}</h2>
        <p>{group.description}</p>
        <ol className="concept-links">
          {group.links.map((link, i) => (
            <li key={link.href}>
              <span className="concept-number" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <a href={link.href}>{link.label} →</a>
                <p>{link.relationship}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <p className="help">
        Links point to material currently available in this demo; ordering is a
        suggestion and does not measure your progress.
      </p>
    </div>
  );
}
