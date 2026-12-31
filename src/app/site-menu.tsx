"use client";
import { useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowDownRight,
  X,
  GitBranch,
  Network,
  Braces,
  Boxes,
  Terminal,
} from "lucide-react";
import { Logo } from "./art";

const picks = [
  [
    "Bash",
    "Shell",
    "Variables, loops, conditionals and one-liners.",
    "cheatsheets/bash.md",
    "Cheat sheet",
    Terminal,
  ],
  [
    "Dijkstra",
    "Graphs",
    "Edit a network and trace the cheapest route.",
    "studio/dijkstra",
    "Visual lab",
    Network,
  ],
  [
    "JavaScript",
    "Languages",
    "Change examples and predict the output.",
    "languages",
    "Workshop",
    Braces,
  ],
  [
    "Two pointers",
    "Patterns",
    "Find a pair by narrowing the search range.",
    "lesson/pair",
    "Lesson",
    Boxes,
  ],
] as const;

export function SiteMenu({
  close,
  active,
  items,
}: {
  close: () => void;
  active: number;
  items: { title: string; url: string }[];
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="siteMenu"
      aria-label="Explore Algoground"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="menuBackdrop" aria-hidden="true">
        <div className="menuFins">
          {Array.from({ length: 11 }, (_, i) => (
            <i
              key={i}
              style={{
                transform:
                  "translateY(" +
                  i * 7 +
                  "vh) rotate(" +
                  (-31 + i * 1.6) +
                  "deg)",
              }}
            />
          ))}
        </div>
      </div>
      <section className="menuPane">
        <div className="menuTop">
          <span className="menuBrand">
            <Logo />
            <strong>Algoground</strong>
          </span>
          <ArrowRight size={20} />
          <button title="Close menu" onClick={close}>
            <X />
          </button>
        </div>
        <div className="menuRoutes">
          {items.map(({ title, url }, i) => (
            <a
              key={url}
              href={url}
              aria-current={i === active ? "page" : undefined}
              onClick={close}
            >
              {i === 0 ? "Home" : title}
              {i === active ? <ArrowDownRight /> : <ArrowRight />}
            </a>
          ))}
        </div>
        <div className="menuMore">
          <small>Resources</small>
          {[
            ["courses", "Courses"],
            ["hundred", "Top 100"],
            ["concept-map", "Concept Map"],
            ["cheatsheets", "Cheat Sheets"],
            ["interview-questions", "Company Archive"],
            ["library", "Reference Library"],
            ["trace-your-code", "Trace Your Code"],
            ["credits", "Credits / Open Source"],
          ].map(([url, name]) => (
            <a key={url} onClick={close} href={"#" + url}>
              {name}
            </a>
          ))}
        </div>
      </section>
      <section className="menuPicks" aria-label="Featured resources">
        {picks.map(([name, topic, description, url, label, Icon], i) => (
          <a href={"#" + url} key={url} onClick={close} className="menuTicket">
            <div>
              <h2>
                {name} <ArrowRight size={18} /> {topic}
              </h2>
              <p>{description}</p>
              <small>({label})</small>
            </div>
            <div className="menuStamp">
              {i === 0 ? "git." : i === 2 ? "JS" : <Icon strokeWidth={1.35} />}
            </div>
          </a>
        ))}
        <a className="allPicks" href="#algorithms" onClick={close}>
          All visualizations <ArrowRight size={20} />
        </a>
      </section>
    </dialog>
  );
}
