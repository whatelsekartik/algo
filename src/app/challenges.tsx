"use client";
import { useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  Code2,
  Layers,
  Search,
  Shuffle,
  Waypoints,
  PanelLeftClose,
  PanelLeftOpen,
  Undo2,
} from "lucide-react";
import { course, groups, paths, languages } from "./course";
import { experiments } from "./studio/registry";
import { packs } from "./studio/packs/index";
import { views } from "./studio/packs/define";
import type { Store } from "./editor";
import { Credits } from "./studio/packs/resources";
import Drill from "./drill";

const collections = [
  {
    name: "Core skills",
    link: "#practice",
    Icon: Code2,
    info: "Solve guided problems in four languages. Run your solution against the published cases.",
  },
  {
    name: "Pattern lab",
    link: "#practice/patterns",
    Icon: Waypoints,
    info: "Choose a problem, predict the next step and change its code. Open Solve to try it from scratch.",
  },
  {
    name: "Challenges",
    link: "#practice/challenges",
    Icon: Layers,
    info: "Write a JavaScript solution and check it against reference examples from the Visual Lab.",
  },
];
const resources = [
  ["Top 100", "#hundred"],
  ["Recognition drills", "#patterns"],
  ["Concept map", "#concept-map"],
  ["Contest ladder", "#contest"],
  ["Company archive", "#interview-questions"],
  ["Cheat sheets", "#cheatsheets"],
];
const core = course.map((x) => ({
  id: x.id,
  name: x.name,
  description: x.problem + " " + x.intro,
  category: groups[x.group],
  difficulty: x.level,
  view: "",
}));
const sets = [
  core,
  packs.map((x) => ({ ...x, view: views[x.view] })),
  experiments.map((x) => ({ ...x, view: x.mode })),
];

function Calendar({ data }: { data: Store["data"] }) {
  const [offset, set] = useState(0);
  const now = new Date(),
    month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const visited = course
    .map((x) => new Date(Number(data["visit-" + x.id])))
    .filter(
      (d) =>
        d.getMonth() === month.getMonth() &&
        d.getFullYear() === month.getFullYear(),
    );
  return (
    <section className="deskBox">
      <div className="deskRow">
        <button aria-label="Previous month" onClick={() => set(offset - 1)}>
          <ChevronLeft />
        </button>
        <strong>
          {month.toLocaleString("en", { month: "long", year: "numeric" })}
        </strong>
        <button
          disabled={offset === 0}
          aria-label="Next month"
          onClick={() => set(offset + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="deskCalendar">
        {[..."SMTWTFS"].map((d, i) => (
          <b key={i}>{d}</b>
        ))}
        {Array.from({ length: days }, (_, i) => (
          <span
            key={i}
            style={
              i === 0 ? { gridColumnStart: month.getDay() + 1 } : undefined
            }
            className={visited.some((d) => d.getDate() === i + 1) ? "seen" : ""}
            aria-current={
              offset === 0 && now.getDate() === i + 1 ? "date" : undefined
            }
          >
            {i + 1}
          </span>
        ))}
      </div>
      <small>Dots mark the latest visit to each guided lesson.</small>
    </section>
  );
}

export default function Practice({
  section,
  data,
  save,
}: Store & { section?: string }) {
  const tab = section === "patterns" ? 1 : section === "challenges" ? 2 : 0;
  const [q, query] = useState(""),
    [topic, pick] = useState("All"),
    [level, grade] = useState("All"),
    [path, choose] = useState("All"),
    [status, show] = useState("All"),
    [fold, collapse] = useState(
      () =>
        typeof window !== "undefined" &&
        window.matchMedia("(max-width:820px)").matches,
    );
  const [filtersOpen,setFiltersOpen] = useState(false);
  const activeFilters=[topic,level,path,status].filter(value=>value!=="All").length;
  const rows = sets[tab],
    categories = [...new Set(rows.map((x) => x.category))],
    levels = [...new Set(rows.map((x) => x.difficulty))];
  const done = (id: string) =>
      data[(tab ? "cleared-" : "solved-") + id] === "yes",
    key = (id: string) => (tab ? "pin-" : "mark-") + id;
  const solved = rows.filter((x) => done(x.id)).length;
  const matches = rows.filter(
    (x) =>
      (status === "All" ||
        (status === "Saved" ? data[key(x.id)] : !done(x.id))) &&
      (topic === "All" || x.category === topic) &&
      (path === "All" || paths[path].includes(x.id)) &&
      (level === "All" || x.difficulty === level) &&
      [x.name, x.description, x.view, x.category]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const open = (id: string) =>
    (tab === 1 ? "#studio/" : tab ? "#challenge/" : "#solve/") + id;
  return (
    <div className={"practiceDesk" + (fold ? " folded" : "")}>
      <aside className="deskLeft">
        <div className="deskBox">
          <div className="deskRow">
            <strong>Practice menu</strong>
            <button
              aria-label={fold ? "Expand menu" : "Collapse menu"}
              aria-expanded={!fold}
              onClick={() => collapse(!fold)}
            >
              {fold ? <PanelLeftOpen /> : <PanelLeftClose />}
            </button>
          </div>
          {!fold && (
            <>
              <div className="deskLinks">
                {collections.map(({ name, link, Icon }, i) => (
                  <a
                    key={link}
                    href={link}
                    aria-current={i === tab ? "page" : undefined}
                  >
                    <Icon size={16} />
                    {name}
                  </a>
                ))}
              </div>
              <div className="deskLinks">
                {resources.map(([title, link]) => (
                  <a key={link} href={link}>
                    {title}
                    <ArrowUpRight size={13} />
                  </a>
                ))}
              </div>
              <details>
                <summary>Preparation paths</summary>
                <div className="deskLinks">
                  {Object.keys(paths).map((name, i) => (
                    <a key={name} href={"#path/" + i}>
                      {name}
                    </a>
                  ))}
                </div>
              </details>
            </>
          )}
        </div>
      </aside>
      <div className="deskMain">
        <div className="deskCourses">
          {(
            [
              ["Foundations", "#learn/0", BookOpen],
              ["Data structures", "#learn/1", Layers],
              ["Algorithms", "#algorithms", Compass],
            ] as const
          ).map(([label, link, Icon]) => (
            <a key={String(link)} href={String(link)}>
              <span>
                <Icon size={21} />
              </span>
              {String(label)}
            </a>
          ))}
        </div>
        <div className="deskTitle">
          <div>
            <h1>
              {collections[tab].name}
              <span>.</span>
            </h1>
            <p>{collections[tab].info}</p>
          </div>
          <strong>
            {solved} / {rows.length}
            <small> Solved</small>
          </strong>
        </div>
        <div className="deskRow deskTabs">
          {collections.map(({ name, link }, i) => (
            <a
              href={link}
              aria-current={i === tab ? "page" : undefined}
              key={link}
            >
              {name}
            </a>
          ))}
        </div>
        <div className="deskRow deskTools">
          <label>
            <Search size={16} />
            <input
              type="search"
              aria-label="Find a problem"
              value={q}
              placeholder="Search problems"
              onChange={(e) => query(e.target.value)}
            />
          </label>
          <button
            title="Shuffle matching problems"
            disabled={!matches.length}
            onClick={() =>
              (location.hash = open(
                matches[Math.floor(Math.random() * matches.length)].id,
              ))
            }
          >
            <Shuffle />
          </button>
          <button
            title="Reset filters"
            onClick={() => {
              query("");
              pick("All");
              grade("All");
              choose("All");
              show("All");
            }}
          >
            <Undo2 />
          </button>
        </div>
        <button className="secondary phoneFilters" aria-controls="practice-filters" aria-expanded={filtersOpen} onClick={()=>setFiltersOpen(!filtersOpen)}>Filters{activeFilters ? ` (${activeFilters})` : ""}</button>
        <div id="practice-filters" className="deskFilters" data-expanded={filtersOpen}>
          <select
            aria-label="Topic"
            value={topic}
            onChange={(e) => pick(e.target.value)}
          >
            <option value="All">All topics</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            aria-label="Difficulty"
            value={level}
            onChange={(e) => grade(e.target.value)}
          >
            <option value="All">All levels</option>
            {levels.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            aria-label="Progress"
            value={status}
            onChange={(e) => show(e.target.value)}
          >
            <option value="All">All progress</option>
            <option>Saved</option>
            <option>Unsolved</option>
          </select>
          {!tab && (
            <>
              <select
                aria-label="Learning path"
                value={path}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="All">All paths</option>
                {Object.keys(paths).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                aria-label="Practice language"
                value={data.lang || "0"}
                onChange={(e) => save("lang", e.target.value)}
              >
                {languages.map((c, i) => (
                  <option key={c} value={i}>
                    {c}
                  </option>
                ))}
              </select>
            </>
          )}
          <small aria-live="polite">{matches.length} results</small>
        </div>
        {categories.map((category) => {
          const list = matches.filter((x) => x.category === category);
          return (
            list.length > 0 && (
              <section key={category} className="deskGroup challengeGroup">
                <h2>
                  {category}
                  <small>
                    {list.filter((x) => done(x.id)).length} / {list.length}
                  </small>
                </h2>
                <div className="deskTable">
                  <div className="deskEntry deskLegend">
                    <span>Status</span>
                    <span>Save</span>
                    <span>Problem</span>
                    <span>Level</span>
                    <span>{tab === 1 ? "Solve" : "Lab"}</span>
                  </div>
                  {list.map((x) => (
                    <div className="deskEntry" key={x.id}>
                      {done(x.id) ? (
                        <CheckCircle2 className="passed" aria-label="Solved" />
                      ) : (
                        <Circle aria-label="Unsolved" />
                      )}
                      <button
                        title={"Bookmark " + x.name}
                        aria-pressed={!!data[key(x.id)]}
                        onClick={() =>
                          save(key(x.id), data[key(x.id)] ? "" : "yes")
                        }
                      >
                        <Bookmark
                          fill={data[key(x.id)] ? "currentColor" : "none"}
                        />
                      </button>
                      <a href={open(x.id)}>
                        {x.name}
                        {tab === 1 && <small>{x.view}</small>}
                      </a>
                      <span className={"level level-" + x.difficulty}>
                        {x.difficulty}
                      </span>
                      <a
                        aria-label={
                          (tab === 1 ? "Solve " : "Visualize ") + x.name
                        }
                        href={
                          (tab === 1
                            ? "#challenge/"
                            : tab
                              ? "#studio/"
                              : "#lab/") + x.id
                        }
                      >
                        {tab === 1 ? <Code2 /> : <Waypoints />}
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            )
          );
        })}
        {!matches.length && (
          <p>No matches. Try another topic or reset the filters.</p>
        )}
        <details className="deskBox">
          <summary>Warm up with a pattern drill</summary>
          <Drill />
        </details>
        <Credits />
      </div>
      <aside className="deskRight">
        <section className="deskBox">
          <strong>{collections[tab].name}</strong>
          <div className="deskStats">
            <div>
              {levels.map((l) => (
                <div key={l}>
                  <span className={"level level-" + l}>{l}</span>{" "}
                  {rows.filter((x) => x.difficulty === l && done(x.id)).length}/
                  {rows.filter((x) => x.difficulty === l).length}
                </div>
              ))}
            </div>
            <div
              className="deskRing"
              style={{
                background:
                  "conic-gradient(var(--brand) " +
                  (100 * solved) / rows.length +
                  "%,var(--line2) 0)",
              }}
            >
              <b>
                {solved}
                <small>Solved</small>
              </b>
            </div>
          </div>
        </section>
        <Calendar data={data} />
        <a className="deskBox deskRow" href="#me">
          My learning & revision <ArrowUpRight />
        </a>
      </aside>
    </div>
  );
}
