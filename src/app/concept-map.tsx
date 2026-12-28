"use client";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import { Dependencies } from "./progression";
import { useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { conceptGroups } from "./concept-map-data";
export default function ConceptMap() {
  const [selected, setSelected] = useState(conceptGroups[0].id);
  const group =
    conceptGroups.find((g) => g.id === selected) ?? conceptGroups[0];
  return (
    <MotionConfig reducedMotion="user">
    <div className="workspace concept-page">
      <div className="crumb">
        <a href="#learn">Curriculum</a> / Concept map
      </div>
      <div className="graph-intro">
        <div>
          <small>DISCOVERY / CONCEPT MAP</small>
          <h1>See how ideas <PointerHighlight containerClassName="inline-block align-baseline"><span>connect.</span></PointerHighlight></h1>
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
        <motion.ol
          key={group.id}
          className="concept-links"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } },
          }}
        >
          {group.links.map((link, i) => (
            <motion.li
              key={link.href}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.4, ease: "easeOut" },
                },
              }}
            >
              <span className="concept-number" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <a href={link.href}>{link.label} →</a>
                <p>{link.relationship}</p>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </section>
      <p className="help">
        Links point to material currently available in this demo; ordering is a
        suggestion and does not measure your progress.
      </p>
    </div>
    </MotionConfig>
  );
}
