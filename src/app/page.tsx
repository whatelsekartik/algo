"use client";
import Drill from "./drill";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Sun,
  Moon,
  Search,
  Menu,
  X,
  ArrowRight,
  ArrowUpRight,
  FlaskConical,
  ChevronRight,
  Bookmark,
  Check,
  BookOpen,
  CodeXml,
  ChevronLeft,
  Layers,
  Network,
  Braces,
  ChartNoAxesColumn,
  GraduationCap,
} from "lucide-react";
import { Art, Logo, colors } from "./art";
import Lab, { Input } from "./lab";
import {
  course,
  get,
  languages,
  paths,
  sample,
  groups,
  summaries,
} from "./course";
import { trace } from "./engine";
import { program } from "./programs";
import { patterns } from "./pattern-content";
import { parseRevision } from "./revision";
import RevisionPanel from "./revision-panel";
import { PrepSeriesInterviews, PrepSeriesTrack } from "./prep-series";
const PrepDoc = dynamic(() => import("./prep-doc"), {
  loading: () => <p>Loading the Intern Prep Series…</p>,
});
const CheatsheetsDoc = dynamic(() => import("./cheatsheets"), {
  loading: () => <p>Loading cheat sheets…</p>,
});
const InterviewQuestionsDoc = dynamic(() => import("./interview-questions"), {
  loading: () => <p>Loading the interview question bank…</p>,
});
const Editor = dynamic(() => import("./editor"), {
  ssr: false,
  loading: () => <p>Loading editor…</p>,
});
const GraphLab = dynamic(() => import("./graph-lab"), {
  loading: () => <p>Loading graph lab…</p>,
});
const DpLab = dynamic(() => import("./dp-lab"), { loading: () => <p>Loading dynamic programming lab…</p> });
const LanguageLab = dynamic(() => import("./language-lab"), { loading: () => <p>Loading language essentials…</p> });
const TreeLab = dynamic(() => import("./tree-lab"), { loading: () => <p>Loading tree lab…</p> });
const RecursionLab = dynamic(() => import("./recursion-lab"), { loading: () => <p>Loading recursion lab…</p> });
const ShortestLab = dynamic(() => import("./shortest-lab"), { loading: () => <p>Loading shortest-path lab…</p> });
const KnapsackLab = dynamic(() => import("./knapsack-lab"), { loading: () => <p>Loading knapsack lab…</p> });
const SieveLab = dynamic(() => import("./sieve-lab"), { loading: () => <p>Loading sieve lab…</p> });
const HashLab = dynamic(() => import("./hash-lab"), { loading: () => <p>Loading hash table lab…</p> });
const AlgorithmIndex = dynamic(() => import("./algorithm-index"), { loading: () => <p>Loading algorithm index…</p> });
const EditDistanceLab = dynamic(() => import("./edit-distance-lab"), { loading: () => <p>Loading edit distance lab…</p> });
const IntervalLab = dynamic(() => import("./interval-lab"), { loading: () => <p>Loading activity selection lab…</p> });
const ListLab = dynamic(() => import("./list-lab"), { loading: () => <p>Loading linked-list lab…</p> });
const QueensLab = dynamic(() => import("./queens-lab"), { loading: () => <p>Loading backtracking lab…</p> });
const ContestGuide = dynamic(() => import("./contest-guide"), { loading: () => <p>Loading contest guide…</p> });
const LanguageFocus = dynamic(() => import("./language-focus"), { loading: () => <p>Loading language topics…</p> });
const ComplexityLab = dynamic(() => import("./complexity-lab"), { loading: () => <p>Loading complexity exploration…</p> });
const CorrectnessLab = dynamic(() => import("./correctness-lab"), { loading: () => <p>Loading correctness lesson…</p> });
const PatternLibrary = dynamic(() => import("./pattern-library"), { loading: () => <p>Loading pattern library…</p> });
const SortingLab = dynamic(() => import("./sorting-lab"), { loading: () => <p>Loading sorting lab…</p> });
const SegmentLab = dynamic(() => import("./segment-lab"), { loading: () => <p>Loading segment tree…</p> });
const ConceptMap = dynamic(() => import("./concept-map"), { loading: () => <p>Loading concept map…</p> });
const nav = ["Explore", "Curriculum", "Visual Lab", "Practice", "My Learning"],
  links = ["home", "learn", "lab/bubble", "practice", "me"];
const icons = [Braces, Layers, Network, ChartNoAxesColumn];
function vendoredPath(slug: string | undefined): string | null {
  if (!slug) return null;
  try {
    const decoded = decodeURIComponent(slug);
    // The viewers additionally whitelist against the vendored manifests.
    if (decoded.includes("..") || decoded.includes("\\")) return null;
    return decoded;
  } catch {
    return null;
  }
}
function prepDocPath(slug: string | undefined): string | null {
  const decoded = vendoredPath(slug);
  if (!decoded) return null;
  return decoded.startsWith("Daily Resources/") || decoded.startsWith("Interviews/")
    ? decoded
    : null;
}
export default function App() {
  const [route, path] = useState("home"),
    [menu, toggle] = useState(false),
    [search, open] = useState(false),
    [q, query] = useState(""),
    [filter, filterBy] = useState("All"),
    [level, difficulty] = useState("All"),
    [large, expand] = useState(false),
    [answer, respond] = useState(-1),
    [demo, pick] = useState("bubble"),
    [input, setInput] = useState<Input>(sample("bubble")),
    [data, store] = useState<Record<string, string>>({}),
    [status, state] = useState("Loading workspace…");
  const [page, slug] = route.split("/"),
    id = page === "home" ? demo : get(slug).id,
    x = get(id),
    [a, t] = input,
    practice = page === "solve",
    personal = page === "me",
    recent = course
      .filter((y) => data["visit-" + y.id])
      .sort((u, v) => +data["visit-" + v.id] - +data["visit-" + u.id]),
    light = data.theme === "light";
  const ready = useRef<Promise<unknown>>(Promise.resolve());
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const dirty = useRef<Record<string, string>>({});
  const workspace = useRef<Record<string, string>>({});
  const localMode = useRef(false);
  function saveLocally() {
    localMode.current = true;
    try {
      localStorage.setItem("algoground-workspace", JSON.stringify(workspace.current));
      state("Preview mode: progress is saved only in this browser.");
    } catch {
      state("Browser storage unavailable. Changes may not persist.");
    }
  }
  function save(item: string, value: string) {
    dirty.current[item] = value;
    workspace.current[item] = value;
    store((old) => ({ ...old, [item]: value }));
    clearTimeout(timers.current[item]);
    timers.current[item] = setTimeout(
      async () => {
        try {
          await ready.current;
          if (localMode.current) {
            saveLocally();
            return;
          }
          const res = await fetch("/api/work", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ item, value }),
            keepalive: true,
          });
          if (!res.ok) throw Error();
        } catch {
          saveLocally();
        }
      },
      item.startsWith("note") ||
        item.startsWith("code") ||
        item.startsWith("attempt")
        ? 350
        : 0,
    );
  }
  useEffect(() => {
    ready.current = fetch("/api/work")
      .then((r) => {
        if (!r.ok) throw new Error("Workspace unavailable");
        return r.json();
      })
      .then((d) => {
        workspace.current = { ...d, ...dirty.current };
        store(workspace.current);
        state("");
      })
      .catch(() => {
        try {
          const saved = JSON.parse(localStorage.getItem("algoground-workspace") || "{}");
          workspace.current = { ...saved, ...dirty.current };
          store(workspace.current);
        } catch {
          // saveLocally reports whether browser storage is available.
        }
        saveLocally();
      });
    function read() {
      const next = location.hash.slice(1) || "home";
      path(next);
      toggle(false);
      open(false);
      filterBy("All");
      difficulty("All");
      expand(false);
      respond(-1);
      const [section, k] = next.split("/");
      if (section === "home") {
        pick("bubble");
        setInput(sample("bubble"));
      } else if (k && ["lesson", "lab", "solve"].includes(section)) {
        if (section !== "lab" || !pending.current) setInput(sample(k));
        pending.current = false;
        save("visit-" + get(k).id, String(Date.now()));
      }
      window.scrollTo(0, 0);
    }
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        query("");
        open(true);
      }
      if (e.key === "Escape") {
        open(false);
        toggle(false);
        expand(false);
      }
    }
    read();
    window.addEventListener("hashchange", read);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", read);
      window.removeEventListener("keydown", key);
    };
    // This listener is registered once; its mutable state is kept in refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pending = useRef(false);
  function go(url: string) {
    open(false);
    toggle(false);
    // Hash routing is intentional in this single-page workspace.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("#" + url);
  }
  function enterLab() {
    // The ref coordinates this event handler with the hashchange listener.
    // eslint-disable-next-line react-hooks/immutability
    pending.current = true;
    go("lab/" + id);
  }
  const results = course.filter((y) =>
    [
      y.name,
      groups[y.group],
      y.level,
      y.problem,
      y.intro,
      ...languages,
      ...languages.map((_, i) => program(y.id, i, [], 0)),
    ]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase().trim()),
  );
  const patternResults = q.trim() ? patterns.filter(p => `${p.name} ${p.signal} ${p.mechanism}`.toLowerCase().includes(q.toLowerCase().trim())) : [];
  const labResults = [
    { id: "algorithms", name: "Algorithm index", keywords: "algorithm registry index reference trace complexity map all" },
    { id: "graph", name: "BFS and DFS graph lab", keywords: "graph breadth first depth first traversal queue stack" },
    { id: "dp", name: "Longest common subsequence lab", keywords: "dynamic programming lcs subsequence table recurrence" },
    { id: "tree", name: "Binary search tree lab", keywords: "bst trees insertion deletion traversal search" },
    { id: "segment", name: "Segment tree range sums", keywords: "segment tree range sum point update query" },
    { id: "sorting", name: "Merge, quick, heap, shell and counting sort lab", keywords: "sort sorting merge quick heap shell counting partition pivot heapify gap counts" },
    { id: "queens", name: "N-Queens backtracking lab", keywords: "queen queens backtracking recursion chess board" },
    { id: "linkedlist", name: "Singly linked list lab", keywords: "linked list pointers nodes reverse insert delete" },
    { id: "shortest", name: "Dijkstra and Bellman–Ford shortest paths", keywords: "graph weighted distance shortest path relaxation dijkstra bellman ford negative cycle" },
    { id: "knapsack", name: "0/1 Knapsack dynamic programming lab", keywords: "knapsack 0/1 dp table subproblem weight capacity value recurrence" },
    { id: "edit-distance", name: "Edit distance (Levenshtein) DP lab", keywords: "edit distance levenshtein dp table substitution insertion deletion dynamic programming" },
    { id: "intervals", name: "Greedy activity selection (intervals)", keywords: "greedy activity selection interval scheduling earliest end time overlap" },
    { id: "sieve", name: "Sieve of Eratosthenes lab", keywords: "sieve eratosthenes prime numbers number theory marking multiples" },
    { id: "hash", name: "Hash table with linear probing lab", keywords: "hash table hashing collision bucket probing linear load factor" },
    { id: "recursion", name: "Recursive Fibonacci call tree", keywords: "recursion call stack fibonacci base case" },
    { id: "concept-map", name: "Concept map", keywords: "topics connections learning paths discovery" },
    { id: "patterns", name: "Problem-solving pattern library", keywords: "two pointers window graph greedy dynamic programming prefix binary backtracking pattern recognition" },
    { id: "correctness", name: "Algorithm correctness and loop invariants", keywords: "correctness proof invariant initialization maintenance termination sum" },
    { id: "complexity", name: "Complexity and operation growth", keywords: "big o big theta time space quadratic logarithmic analysis" },
    { id: "contest", name: "Competitive programming starter guide", keywords: "contest bronze silver prefix sums simulation two pointers intern prep series quant devclub iitd problem of the day 40-day" },
    { id: "prep", name: "SDE Intern Prep Series (vendored)", keywords: "intern prep series devclub iitd 40-day quant interview experiences dsa problem of the day solutions" },
    { id: "cheatsheets", name: "Cheat Sheets (vendored)", keywords: "cheat sheet cheatsheets shortcuts bash git docker python regex reference quick tools keyboard" },
    { id: "interview-questions", name: "Interview questions by company (vendored)", keywords: "interview questions companies amazon google microsoft geeksforgeeks bank links sde" },
    { id: "language-focus", name: "Language-specific features", keywords: "python generator list java interface arraylist c++ template vector javascript closure promise" },
    { id: "languages", name: "Language essentials", keywords: "python javascript c++ java beginner variables loops conditions arrays" },
  ].filter((lab) => (lab.name + " " + lab.keywords).toLowerCase().includes(q.toLowerCase().trim()));
  const active =
    page === "graph" || page === "dp" || page === "tree" || page === "recursion" || page === "shortest" || page === "linkedlist" || page === "queens" || page === "sorting" || page === "segment" || page === "knapsack" || page === "sieve" || page === "hash" || page === "algorithms" || page === "edit-distance" || page === "intervals"
      ? 2
      : page === "lesson" || page === "path" || page === "languages" || page === "language-focus" || page === "contest" || page === "complexity" || page === "correctness" || page === "patterns" || page === "concept-map" || page === "prep" || page === "cheatsheets" || page === "interview-questions"
      ? 1
      : page === "solve"
        ? 3
        : links.findIndex((k) => k.split("/")[0] === page);
  function list(ids: string[], dest = "lesson") {
    return (
      <div className="list">
        {ids.map((k) => {
          const y = get(k),
            Icon = icons[y.group];
          return (
            <a key={k} href={"#" + dest + "/" + k}>
              <Icon color={colors[y.group]} size={19} />
              <span className="grow">
                {y.name}
                {dest === "solve" && <small>{y.problem}</small>}
              </span>
              {data[(dest === "solve" ? "solved-" : "done-") + k] && (
                <Check color="#35cdb2" size={17} />
              )}
              <small>{y.level}</small>
              <ChevronRight size={16} />
            </a>
          );
        })}
        {!ids.length && <p>No matching lessons.</p>}
      </div>
    );
  }
  function topics() {
    return (
      <div className="topics">
        {groups.map((g, i) => (
          <a href={"#learn/" + i} key={g} className={"topic art" + i}>
            <ArrowUpRight size={19} />
            <Art i={i} />
            <h3>{i === 0 ? "Programming" : i === 3 ? "Patterns" : g}</h3>
            <p>{summaries[i]}</p>
          </a>
        ))}
      </div>
    );
  }
  function player(home = false) {
    return (
      <Lab
        save={save}
        stored={data["example-" + id]}
        key={route + id}
        id={id}
        input={input}
        onInput={setInput}
        home={home}
        choose={(v) => {
          if (home) {
            pick(v);
            setInput(sample(v));
          } else go((page === "lesson" ? "lesson/" : "lab/") + v);
        }}
        large={large}
        expand={home ? enterLab : () => expand(!large)}
      />
    );
  }
  const idx = course.indexOf(x),
    next = course[(idx + 1) % course.length];
  const saved = (s: string) =>
    course.filter((y) => data[s + "-" + y.id]).map((y) => y.id);
  const group = page === "learn" && slug && groups[+slug] ? +slug : -1;
  function editor() {
    return (
      <Editor
        key={route + JSON.stringify(input)}
        id={id}
        input={input}
        data={data}
        save={save}
        practice={practice}
      />
    );
  }
  return (
    <div className={"app" + (light ? " light" : "")}>
      <nav>
        <div className="container row">
          <a className="brand row" href="#home">
            <Logo />
            Algoground
          </a>
          <div className={"navlinks " + (menu ? "shown" : "")}>
            {nav.map((s, i) => (
              <a
                key={s}
                className={i === active ? "current" : ""}
                href={"#" + links[i]}
                onClick={() => toggle(false)}
              >
                {s}
              </a>
            ))}
          </div>
          <span className="grow" />
          <button
            className="search"
            title="Search"
            onClick={() => {
              query("");
              open(true);
            }}
          >
            <Search size={17} />
            <span>Search...</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            className="theme"
            title="Toggle theme"
            onClick={() => save("theme", light ? "dark" : "light")}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <a href="#me" title="My Learning" className="avatar">
            <svg viewBox="0 0 36 36">
              <circle cx="24" cy="11" r="5" fill="#ffe8bc" />
              <path d="M0 28L12 9 30 30H0" fill="#4766ab" />
              <path d="M0 26L11 19 16 24 31 13 38 18V36H0" fill="#234881" />
              <path d="M0 34L21 24 28 26 36 21V36H0" fill="#12294f" />
            </svg>
          </a>
          <button className="hamb" title="Menu" onClick={() => toggle(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
      {status && <div className="notice">{status}</div>}
      <main className="container">
        {page === "home" ? (
          <>
            <div className="hero">
              <div className="heroText">
                <h1>
                  Algorithms,
                  <br />
                  <em>made visual.</em>
                </h1>
                <p>
                  Master data structures and algorithms through interactive
                  visualizations, hands-on coding, and guided practice.
                </p>
                <div className="actions wrap">
                  <a
                    className="primary"
                    href={recent.length ? "#lesson/" + recent[0].id : "#learn"}
                  >
                    {recent.length ? "Continue learning" : "Start learning"}
                    <ArrowRight size={18} />
                  </a>
                  <button className="secondary" onClick={enterLab}>
                    <FlaskConical size={18} />
                    Open Visual Lab
                  </button>
                </div>
              </div>
              {player(true)}
            </div>
            <div className="sectionHead row">
              <h2>Explore by topic</h2>
              <a href="#learn">
                View curriculum <ArrowRight />
              </a>
            </div>
            {topics()}
            <p><a className="secondary" href="#concept-map">Explore the concept map →</a></p>
            <div className="lower">
              <div>
                <div className="sectionHead row">
                  <h2>
                    {recent.length
                      ? "Recently explored"
                      : "Popular visualizations"}
                  </h2>
                  <a href="#lab/bubble">
                    Visual Lab <ArrowRight />
                  </a>
                </div>
                {list(
                  recent.length
                    ? recent.slice(0, 4).map((y) => y.id)
                    : ["binary", "bubble", "stack", "selection"],
                  "lab",
                )}
              </div>
              <div>
                <div className="sectionHead row">
                  <h2>Learning paths</h2>
                </div>
                {pathList()}
              </div>
            </div>
          </>
        ) : page === "learn" || page === "path" ? (
          <div className="inside">
            <a
              className="back"
              href={group >= 0 || page === "path" ? "#learn" : "#home"}
            >
              <ChevronLeft />
              {group >= 0 || page === "path" ? "Curriculum" : "Explore"}
            </a>
            {page === "path" ? (
              <>
                <h1>{Object.keys(paths)[+slug]}</h1>
                <p>
                  Follow this starter sequence. Pass each concept check and
                  solve its coding exercise before moving on.
                </p>
                {list(Object.values(paths)[+slug] || [])}
                {+slug === 3 && (
                  <>
                    <h2>Contest preparation</h2>
                    <p><a className="secondary" href="#contest">Open guided contest examples →</a></p>
                    <p>
                      Bronze: practice counting and simulation. Silver: move
                      from repeated scans to prefix sums and sorted pointers.
                      Try the problem below before viewing the reference
                      implementation.
                    </p>
                    <a className="link" href="#solve/prefix">
                      Prefix sum challenge →
                    </a>
                    <p>
                      For Gold, Platinum and advanced topics, continue with the
                      independent{" "}
                      <a className="link" href="https://usaco.guide/">
                        USACO Guide ↗
                      </a>
                      .
                    </p>
                    <PrepSeriesTrack />
                  </>
                )}
                {+slug === 2 && (
                  <>
                    <h2>Company research</h2>
                    <p>
                      Historical public problem collections, not predictions of
                      future interview questions.
                    </p>
                    <div className="wrap">
                      {["Google", "Amazon", "Microsoft"].map((c) => (
                        <a
                          key={c}
                          className="secondary"
                          href={
                            "https://github.com/liquidslr/leetcode-company-wise-problems/tree/main/" +
                            c
                          }
                        >
                          {c}
                          <ArrowUpRight size={15} />
                        </a>
                      ))}
                    </div>
                    <PrepSeriesInterviews />
                  </>
                )}
              </>
            ) : (
              <>
                <h1>{group < 0 ? "Curriculum" : groups[group]}</h1>
                {group < 0 ? (
                  <>
                    <p>Choose a starting point or follow a guided path.</p>
                    {pathList()}
                  </>
                ) : (
                  <p>{summaries[group]}</p>
                )}
                {groups.map(
                  (g, i) =>
                    (group < 0 || group === i) && (
                      <div key={g}>
                        <h2>
                          <small style={{ color: colors[i] }}>0{i}　</small>
                          {g}
                        </h2>
                        {i === 3 && <p><a className="secondary" href="#patterns">Open pattern library →</a></p>}
                        {i === 0 && <div className="wrap tracks"><a className="secondary" href="#complexity">Explore complexity growth →</a><a className="secondary" href="#correctness">Explore loop invariants →</a></div>}
                        {i === 0 && (
                          <div className="wrap tracks">
                            {languages.map((l, j) => (
                              <button
                                key={l}
                                className="secondary"
                                onClick={() => {
                                  save("lang", String(j));
                                  go("languages");
                                }}
                              >
                                {l} <ArrowRight size={14} />
                              </button>
                            ))}
                          </div>
                        )}
                        {list(
                          course.filter((y) => y.group === i).map((y) => y.id),
                        )}
                      </div>
                    ),
                )}
                {group >= 0 && (
                  <a className="primary" href={"#learn/" + ((group + 1) % 4)}>
                    Next: {groups[(group + 1) % 4]} <ArrowRight size={16} />
                  </a>
                )}
              </>
            )}
          </div>
        ) : page === "practice" ? (
          <div className="inside">
            <h1>Practice</h1>
            <p>
              Write a function, run examples, then check edge cases. Evaluation
              runs locally in JavaScript.
            </p>
            <Drill />
            <div className="wrap tracks">
              <select
                aria-label="Topic"
                value={filter}
                onChange={(e) => filterBy(e.target.value)}
              >
                <option value="All">All topics</option>
                {groups.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <select
                aria-label="Difficulty"
                value={level}
                onChange={(e) => difficulty(e.target.value)}
              >
                <option value="All">All levels</option>
                {["Beginner", "Easy", "Intermediate"].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>
            {list(
              course
                .filter(
                  (y) =>
                    (filter === "All" || groups[y.group] === filter) &&
                    (level === "All" || level === y.level),
                )
                .map((y) => y.id),
              "solve",
            )}
            <h2>Preparation paths</h2>
            {pathList()}
          </div>
        ) : personal ? (
          <div className="inside">
            <h1>My Learning</h1>
            <p>Your notes, code and results are saved for this browser.</p>
            <RevisionPanel data={data} save={save} />
            {[
              ["Recent lessons", recent.map((y) => y.id)],
              ["Bookmarks", saved("mark")],
              ["Review again", saved("review")],
              ["Concept checks passed", saved("done")],
              ["Problems solved", saved("solved")],
              ["Personal notes", saved("note")],
              ["Saved inputs", saved("example")],
              [
                "Code drafts",
                course
                  .filter((y) =>
                    languages.some(
                      (_, i) => data[`code-${y.id}-${i}`] !== undefined,
                    ),
                  )
                  .map((y) => y.id),
              ],
              [
                "Practice drafts",
                course
                  .filter((y) =>
                    languages.some(
                      (_, i) => data[`attempt-${y.id}-${i}`] !== undefined,
                    ),
                  )
                  .map((y) => y.id),
              ],
            ].map(
              ([s, ids]) =>
                (ids as string[]).length > 0 && (
                  <div key={String(s)}>
                    <h2>{s}</h2>
                    {list(
                      ids as string[],
                      ["Problems solved", "Practice drafts"].includes(String(s))
                        ? "solve"
                        : "lesson",
                    )}
                  </div>
                ),
            )}
            {!recent.length && (
              <>
                <p>
                  No lessons visited yet. Start with variables or choose your
                  own path.
                </p>
                <a className="primary" href="#learn">
                  Explore curriculum <ArrowRight size={16} />
                </a>
              </>
            )}
          </div>
        ) : page === "graph" ? (
          <GraphLab />
        ) : page === "dp" ? (
          <DpLab />
        ) : page === "tree" ? (
          <TreeLab />
        ) : page === "recursion" ? (
          <RecursionLab />
        ) : page === "shortest" ? (
          <ShortestLab />
        ) : page === "knapsack" ? (
          <KnapsackLab />
        ) : page === "edit-distance" ? (
          <EditDistanceLab />
        ) : page === "intervals" ? (
          <IntervalLab />
        ) : page === "algorithms" ? (
          <AlgorithmIndex />
        ) : page === "sieve" ? (
          <SieveLab />
        ) : page === "hash" ? (
          <HashLab />
        ) : page === "linkedlist" ? (
          <ListLab />
        ) : page === "queens" ? (
          <QueensLab />
        ) : page === "sorting" ? (
          <SortingLab />
        ) : page === "segment" ? (
          <SegmentLab />
        ) : page === "prep" ? (
          <PrepDoc doc={prepDocPath(slug)} />
        ) : page === "cheatsheets" ? (
          <CheatsheetsDoc doc={vendoredPath(slug)} />
        ) : page === "interview-questions" ? (
          <InterviewQuestionsDoc doc={vendoredPath(slug)} />
        ) : page === "concept-map" ? (
          <ConceptMap />
        ) : page === "patterns" ? (
          <PatternLibrary key={slug || "index"} initial={slug} />
        ) : page === "contest" ? (
          <ContestGuide />
        ) : page === "complexity" ? (
          <ComplexityLab />
        ) : page === "correctness" ? (
          <CorrectnessLab />
        ) : page === "language-focus" ? (
          <LanguageFocus lang={Number(data.lang || 0)} save={save} />
        ) : page === "languages" ? (
          <LanguageLab lang={Number(data.lang || 0)} save={save} />
        ) : (
          <div className="workspace">
            <div className="wrap crumb">
              <a href={practice ? "#practice" : "#learn"}>
                {practice ? "Practice" : "Curriculum"}
              </a>
              <ChevronRight />
              <a href={"#learn/" + x.group}>{groups[x.group]}</a>
              <ChevronRight />
              {x.name}
              <span className="grow" />
              <button
                title="Bookmark"
                onClick={() =>
                  save("mark-" + id, data["mark-" + id] ? "" : "yes")
                }
              >
                <Bookmark fill={data["mark-" + id] ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="wrap heading">
              <h1>{page === "lab" ? "Visual Lab" : x.name}</h1>
              <span className="grow" />
              {page === "lesson" && <button className="secondary" onClick={() => save("revision-" + id, parseRevision(data["revision-" + id]) ? "" : JSON.stringify({due: Date.now(), stage: 0}))}>{parseRevision(data["revision-" + id]) ? "Remove from revision" : "Add to revision"}</button>}
              {page !== "lesson" && (
                <a className="secondary" href={"#lesson/" + id}>
                  <BookOpen size={16} />
                  Lesson
                </a>
              )}
              {page !== "lab" && (
                <button className="secondary" onClick={enterLab}>
                  <FlaskConical size={16} />
                  Visual Lab
                </button>
              )}
              {!practice && (
                <a className="primary" href={"#solve/" + id}>
                  <CodeXml size={16} />
                  Practice
                </a>
              )}
            </div>
            {practice ? (
              <div className="split">
                <article>
                  <small>
                    {x.level} · {groups[x.group]}
                  </small>
                  <h2>Challenge</h2>
                  <p>{x.problem}</p>
                  <p>
                    Implement solve(a, t). Input: 0–14 integers from −99 to 99
                    and an integer t in the same range. Ignore t unless
                    specified.
                  </p>
                  <pre>
                    solve([{a.join(", ")}], {t})<br />→{" "}
                    {JSON.stringify(trace(id, a, t).at(-1)?.result)}
                  </pre>
                  <details>
                    <summary>Hint</summary>
                    <p>{x.hint}</p>
                  </details>
                  <details>
                    <summary>Complexity target</summary>
                    <p>
                      O({x.time}) time · O({x.space}) auxiliary space
                    </p>
                  </details>
                  <h2>Try next</h2>
                  {list([next.id], "solve")}
                </article>
                {editor()}
              </div>
            ) : page === "lab" ? (
              <>
              <div className="graph-link"><span>Explore beyond arrays: trace a graph, build a dynamic programming table, or strike out composites.</span><div className="wrap"><a className="secondary" href="#segment">Segment tree →</a><a className="secondary" href="#sorting">Advanced sorting →</a><a className="secondary" href="#graph">Graph lab →</a><a className="secondary" href="#dp">DP lab →</a><a className="secondary" href="#knapsack">0/1 Knapsack →</a><a className="secondary" href="#edit-distance">Edit distance →</a><a className="secondary" href="#intervals">Activity selection →</a><a className="secondary" href="#tree">Tree lab →</a><a className="secondary" href="#linkedlist">Linked list →</a><a className="secondary" href="#recursion">Recursion lab →</a><a className="secondary" href="#queens">N-Queens →</a><a className="secondary" href="#algorithms">Algorithm index →</a><a className="secondary" href="#shortest">Shortest paths →</a><a className="secondary" href="#sieve">Sieve of Eratosthenes →</a><a className="secondary" href="#hash">Hash table →</a></div></div>
              <div className={large ? "" : "split labSplit"}>
                {player()}
                {!large && editor()}
              </div>
              </>
            ) : (
              <>
                <div className={large ? "" : "split"}>
                  {!large && (
                    <article>
                      <small>
                        {x.level} · O({x.time}) time · O({x.space}) space
                      </small>
                      <h2>The intuition</h2>
                      <p>{x.intro}</p>
                      <h2>How it works</h2>
                      <p>{x.deep}</p>
                      <h2>Watch out for</h2>
                      <p>{x.mistake}</p>
                    </article>
                  )}
                  {player()}
                </div>
                {!large && (
                  <div className="split lessonBottom">
                    <article>
                      <h2>Check your understanding</h2>
                      <p>{x.question}</p>
                      {x.choices.map((c, i) => (
                        <button
                          key={c}
                          className={"choice " + (answer === i ? "chosen" : "")}
                          onClick={() => {
                            respond(i);
                            if (i === x.answer) save("done-" + id, "yes");
                            save("review-" + id, i === x.answer ? "" : "yes");
                          }}
                        >
                          {c}
                        </button>
                      ))}
                      {answer >= 0 && (
                        <p>
                          {answer === x.answer ? "Correct. " : "Not quite. "}
                          {x.why}
                        </p>
                      )}
                      <h2>Personal notes</h2>
                      <textarea
                        placeholder="Write a note…"
                        value={data["note-" + id] || ""}
                        onChange={(e) => save("note-" + id, e.target.value)}
                      />
                      <h2>Up next</h2>
                      {list([next.id])}
                    </article>
                    {editor()}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>
      {search && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) open(false);
          }}
        >
          <section className="panel modal" role="dialog" aria-label="Search">
            <div className="row inset">
              <Search />
              <input
                autoFocus
                placeholder="Search topics, code, problems…"
                value={q}
                onChange={(e) => query(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    if (results[0]) go("lesson/" + results[0].id);
                    else if (patternResults[0]) go("patterns/" + patternResults[0].id);
                    else if (labResults[0]) go(labResults[0].id);
                  }
                }}
              />
              <button title="Close" onClick={() => open(false)}>
                <X />
              </button>
            </div>
            <div onClick={() => open(false)}>
              {patternResults.length > 0 && <div className="list">{patternResults.map(p => <a href={"#patterns/" + p.id} key={p.id}><Layers size={19} /><span className="grow">{p.name}</span><small>Pattern</small><ChevronRight size={16} /></a>)}</div>}
              {labResults.length > 0 && <div className="list">{labResults.map(lab => <a href={"#" + lab.id} key={lab.id}><FlaskConical size={19} /><span className="grow">{lab.name}</span><small>{["languages", "language-focus", "complexity", "correctness"].includes(lab.id) ? "Foundations" : ["contest", "patterns"].includes(lab.id) ? "Learning guide" : "Visual lab"}</small><ChevronRight size={16} /></a>)}</div>}
              {results.length > 0 ? list(results.map((y) => y.id)) : !labResults.length && !patternResults.length && <p className="inset">No matching lessons, patterns, or labs.</p>}
            </div>
          </section>
        </div>
      )}
    </div>
  );
  function pathList() {
    return (
      <div className="list">
        {Object.keys(paths).map((k, i) => (
          <a key={k} href={"#path/" + i}>
            <GraduationCap size={19} />
            <span className="grow">{k}</span>
            <ChevronRight size={16} />
          </a>
        ))}
      </div>
    );
  }
}
