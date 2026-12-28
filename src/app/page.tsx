"use client";
import type { Run } from "./studio/sandbox";
import { pseudo } from "./engine";
const Studio = dynamic(() => import("./studio/studio"), {
  loading: () => <MorphLoader label="visual lab" />,
});
const Player = dynamic(() => import("./studio/player").then((m) => m.Player));
import Drill from "./drill";
const HomeNavigation = dynamic(() => import("@/components/home-navigation"), {
  ssr: false,
});
import BackgroundCubesGridPerspectiveDemo from "@/components/background-cubes-grid-perspective-demo";
import { SiteMenu } from "./site-menu";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { MorphLoader } from "@/components/morph-loader";
import { CountUp } from "@/components/count-up";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import { FeyCards } from "@/components/ui/fey-cards";
import ThreeDMarqueeDemo from "@/components/3d-marquee-demo";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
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
import { Art, colors } from "./art";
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
const ChallengeList = dynamic(() => import("./challenges"));
const Finder = dynamic(() => import("./finder"));

import { parseRevision } from "./revision";
import RevisionPanel from "./revision-panel";
import { PrepSeriesInterviews, PrepSeriesTrack } from "./prep-series";
const PrepDoc = dynamic(() => import("./prep-doc"), {
  loading: () => <MorphLoader label="the Intern Prep Series" />,
});
const CheatsheetsDoc = dynamic(() => import("./cheatsheets"), {
  loading: () => <MorphLoader label="cheat sheets" />,
});
const InterviewQuestionsDoc = dynamic(() => import("./interview-questions"), {
  loading: () => <MorphLoader label="the interview question bank" />,
});
const Collections = dynamic(() => import("./collections"), {
  loading: () => <MorphLoader label="the reference library" />,
});
const libraryRoutes = [
  "library",
  "ta-python",
  "ta-typescript",
  "ta-javascript",
  "ta-website",
  "trekhleb",
  "cp-algorithms",
  "neetcode",
  "doocs",
];
const Editor = dynamic(() => import("./editor"), {
  ssr: false,
  loading: () => <MorphLoader label="editor" />,
});
const GraphLab = dynamic(() => import("./graph-lab"), {
  loading: () => <MorphLoader label="graph lab" />,
});
const DpLab = dynamic(() => import("./dp-lab"), {
  loading: () => <MorphLoader label="dynamic programming lab" />,
});
const LanguageLab = dynamic(() => import("./language-lab"), {
  loading: () => <MorphLoader label="language essentials" />,
});
const TreeLab = dynamic(() => import("./tree-lab"), {
  loading: () => <MorphLoader label="tree lab" />,
});
const RecursionLab = dynamic(() => import("./recursion-lab"), {
  loading: () => <MorphLoader label="recursion lab" />,
});
const ShortestLab = dynamic(() => import("./shortest-lab"), {
  loading: () => <MorphLoader label="shortest-path lab" />,
});
const KnapsackLab = dynamic(() => import("./knapsack-lab"), {
  loading: () => <MorphLoader label="knapsack lab" />,
});
const SieveLab = dynamic(() => import("./sieve-lab"), {
  loading: () => <MorphLoader label="sieve lab" />,
});
const CrtLab = dynamic(() => import("./crt-lab"), {
  loading: () => <MorphLoader label="chinese remainder lab" />,
});
const PatternRaceLab = dynamic(() => import("./pattern-race-lab"), {
  loading: () => <MorphLoader label="pattern arena" />,
});
const HashLab = dynamic(() => import("./hash-lab"), {
  loading: () => <MorphLoader label="hash table lab" />,
});
const AlgorithmIndex = dynamic(() => import("./algorithm-index"), {
  loading: () => <MorphLoader label="algorithm index" />,
});
const EditDistanceLab = dynamic(() => import("./edit-distance-lab"), {
  loading: () => <MorphLoader label="edit distance lab" />,
});
const IntervalLab = dynamic(() => import("./interval-lab"), {
  loading: () => <MorphLoader label="activity selection lab" />,
});
const ListLab = dynamic(() => import("./list-lab"), {
  loading: () => <MorphLoader label="linked-list lab" />,
});
const QueensLab = dynamic(() => import("./queens-lab"), {
  loading: () => <MorphLoader label="backtracking lab" />,
});
const ContestGuide = dynamic(() => import("./contest-guide"), {
  loading: () => <MorphLoader label="contest guide" />,
});
const LanguageFocus = dynamic(() => import("./language-focus"), {
  loading: () => <MorphLoader label="language topics" />,
});
const ComplexityLab = dynamic(() => import("./complexity-lab"), {
  loading: () => <MorphLoader label="complexity exploration" />,
});
const CorrectnessLab = dynamic(() => import("./correctness-lab"), {
  loading: () => <MorphLoader label="correctness lesson" />,
});
const PatternLibrary = dynamic(() => import("./pattern-library"), {
  loading: () => <MorphLoader label="pattern library" />,
});
const SortingLab = dynamic(() => import("./sorting-lab"), {
  loading: () => <MorphLoader label="sorting lab" />,
});
const SegmentLab = dynamic(() => import("./segment-lab"), {
  loading: () => <MorphLoader label="segment tree" />,
});
const ConceptMap = dynamic(() => import("./concept-map"), {
  loading: () => <MorphLoader label="concept map" />,
});
const nav = ["Explore", "Curriculum", "Visual Lab", "Practice", "My Learning"],
  links = ["home", "learn", "algorithms", "practice", "me"];
const icons = [Braces, Layers, Network, ChartNoAxesColumn];
const heroWords = [
  "made visual",
  "made interactive",
  "made hands-on",
  "made unforgettable",
];
function FlipWord() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(
      () => setIndex((v) => (v + 1) % heroWords.length),
      2800,
    );
    return () => clearInterval(timer);
  }, [reduce]);
  return (
    <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={heroWords[index]}
          className="inline-block"
          initial={reduce ? false : { y: "60%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-60%", opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {heroWords[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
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
  return decoded.startsWith("Daily Resources/") ||
    decoded.startsWith("Interviews/")
    ? decoded
    : null;
}
export default function App() {
  const [replay, showRun] = useState<Run>(),
    [position, seek] = useState(0);
  function display(r?: Run) {
    seek(0);
    showRun(r);
  }
  const [route, path] = useState("home"),
    [menu, toggle] = useState(false),
    [search, open] = useState(false),
    [problemSearch, findProblem] = useState(""),
    [pathFilter, selectPath] = useState("All"),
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
  const [account, setAccount] = useState(""),
    [auth, setAuth] = useState(false),
    [history, setHistory] = useState<
      { kind: string; topic: string; created: string }[]
    >([]);
  const owner = useRef<string | null>(null);
  const ready = useRef<Promise<unknown>>(Promise.resolve());
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const dirty = useRef<Record<string, string>>({});
  const workspace = useRef<Record<string, string>>({});
  const localMode = useRef(false);
  function saveLocally() {
    localMode.current = true;
    try {
      localStorage.setItem(
        "algoground-workspace",
        JSON.stringify(workspace.current),
      );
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
            body: JSON.stringify({ item, value, account: owner.current }),
            keepalive: value.length < 12000,
          });
          if (!res.ok) throw Error();
        } catch {
          state(
            "Could not sync. Keep this tab open and check your connection or sign in again.",
          );
        }
      },
      item.startsWith("note") ||
        item.startsWith("code") ||
        item.startsWith("attempt") ||
        item.startsWith("journal-") ||
        item.startsWith("draft-") ||
        item.startsWith("task-")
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
        if (d.local) {
          localMode.current = true;
          throw Error("Local mode");
        }
        owner.current = d.account;
        setAccount(d.account);
        setAuth(!!d.auth);
        setHistory(d.events || []);
        workspace.current = { ...d.data, ...dirty.current };
        store(workspace.current);
        state(
          new URLSearchParams(location.search).has("auth")
            ? "Sign-in failed. Please retry."
            : "",
        );
      })
      .catch(() => {
        if (!localMode.current) {
          state("Workspace unavailable. Changes are temporary.");
          return;
        }
        try {
          const saved = JSON.parse(
            localStorage.getItem("algoground-workspace") || "{}",
          );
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
      display();
      toggle(false);
      open(false);
      filterBy("All");
      findProblem("");
      selectPath("All");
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

        toggle(false);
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
  const active =
    page === "studio" ||
    page === "lab" ||
    page === "graph" ||
    page === "dp" ||
    page === "tree" ||
    page === "recursion" ||
    page === "shortest" ||
    page === "linkedlist" ||
    page === "queens" ||
    page === "sorting" ||
    page === "segment" ||
    page === "knapsack" ||
    page === "sieve" ||
    page === "crt" ||
    page === "arena" ||
    page === "hash" ||
    page === "algorithms" ||
    page === "edit-distance" ||
    page === "intervals"
      ? 2
      : page === "lesson" ||
          page === "path" ||
          page === "languages" ||
          page === "language-focus" ||
          page === "contest" ||
          page === "complexity" ||
          page === "correctness" ||
          page === "patterns" ||
          page === "concept-map" ||
          page === "prep" ||
          page === "cheatsheets" ||
          page === "interview-questions" ||
          libraryRoutes.includes(page)
        ? 1
        : page === "solve" || page === "challenge"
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
      <MotionConfig reducedMotion="user">
        <div className="topics">
        {groups.map((g, i) => (
          <motion.a
            href={"#learn/" + i}
            key={g}
            className={"topic art" + i}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.07, ease: "easeOut" }}
          >
            <ArrowUpRight size={19} />
            <Art i={i} />
            <h3>{i === 0 ? "Programming" : i === 3 ? "Patterns" : g}</h3>
            <p>{summaries[i]}</p>
          </motion.a>
        ))}
        </div>
      </MotionConfig>
    );
  }
  function player(home = false) {
    if (!home && replay)
      return (
        <section className="panel">
          <div className="wrap toolbar">
            <strong>Your code · {x.name}</strong>
            <span className="grow" />
            <button className="secondary" onClick={() => display()}>
              Back to reference
            </button>
          </div>
          <Player
            run={replay}
            mode={id}
            lines={
              data["code-" + id + "-0"] === undefined && !practice
                ? pseudo[id]
                : []
            }
            pos={position}
            move={seek}
          />
          <pre className="output">
            Returned · {JSON.stringify(replay.result) ?? "undefined"}
          </pre>
        </section>
      );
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
        onRun={display}
        line={replay?.events[position]?.source ?? 0}
      />
    );
  }
  return (
    <div
      className={
        "app" +
        (light ? " light" : "") +
        (page === "cheatsheets" ? " sheetMode" : "")
      }
    >
      <div aria-hidden="true" className="h-[74px]" />
      {menu && (
        <SiteMenu
          active={active}
          close={() => toggle(false)}
          items={nav.map((title, i) => ({ title, url: "#" + links[i] }))}
        />
      )}
      {status && !status.startsWith("Preview mode") && (
        <div role="status" className="syncAlert">
          {status}
        </div>
      )}
      {!menu && !search && !large && !account && (
        <HomeNavigation
          light={light}
          onToggleTheme={() => save("theme", light ? "dark" : "light")}
          onSearch={() => open(true)}
          onOpenMenu={() => toggle(true)}
        />
      )}
      <main className="container">
        {page === "home" ? (
          <>
            <BackgroundCubesGridPerspectiveDemo
              light={light}
              covered={menu || search || large}
            >
              <div className="heroText">
                <h1>
                  Algorithms,
                  <br />
                  <em><FlipWord /></em>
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
            </BackgroundCubesGridPerspectiveDemo>
            <div className="sectionHead row">
              <h2>Explore by topic</h2>
              <a href="#learn">
                View curriculum <ArrowRight />
              </a>
            </div>
            {topics()}
            <MotionConfig reducedMotion="user">
              <section
                className="home-showcase"
                aria-labelledby="home-marquee-heading"
              >
                <h2 id="home-marquee-heading">
                  Every concept,{" "}
                  <PointerHighlight containerClassName="inline-block align-baseline">
                    <span>made visual</span>
                  </PointerHighlight>
                </h2>
                <p className="help">
                  A living wall from the Visual Lab — the tilted marquee
                  drifts on its own; hover any card to lift it.
                </p>
                <ThreeDMarqueeDemo />
              </section>
            </MotionConfig>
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
            <MotionConfig reducedMotion="user">
              <section
                className="home-showcase"
                aria-labelledby="home-fey-heading"
              >
                <h2 id="home-fey-heading">
                  Built from the{" "}
                  <PointerHighlight containerClassName="inline-block align-baseline">
                    <span>best pieces</span>
                  </PointerHighlight>
                  , tuned for you
                </h2>
                <div className="home-fey">
                  <FeyCards />
                </div>
              </section>
            </MotionConfig>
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
                    <p>
                      <a className="secondary" href="#contest">
                        Open guided contest examples →
                      </a>
                    </p>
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
                      For Gold through advanced exploration, use the{" "}
                      <a className="link" href="#contest">
                        internal contest ladder
                      </a>{" "}
                      and the independent{" "}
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
                    <div className="wrap labnav">
                      <a href="#concept-map">Concept map</a>
                      <a href="#algorithms">Visual Lab</a>
                      <a href="#contest">Contest ladder</a>
                      <a href="#cheatsheets">Cheat sheets</a>
                      <a href="#prep">Internship prep</a>
                      <a href="#interview-questions">Company archive</a>
                      <a href="#library">Reference library</a>
                    </div>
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
                        {i === 3 && (
                          <p>
                            <a className="secondary" href="#patterns">
                              Open pattern library →
                            </a>
                          </p>
                        )}
                        {i === 0 && (
                          <div className="wrap tracks">
                            <a className="secondary" href="#complexity">
                              Explore complexity growth →
                            </a>
                            <a className="secondary" href="#correctness">
                              Explore loop invariants →
                            </a>
                          </div>
                        )}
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
              runs locally in JavaScript and through a configured sandbox for
              Python, C++ and Java.
            </p>
            <details>
              <summary>Warm up with a pattern drill</summary>
              <Drill />
            </details>
            <div className="wrap labnav">
              <a href="#patterns">Pattern recognition</a>
              <a href="#contest">Contest ladder</a>
              <a href="#interview-questions">
                Filter historical questions by company
              </a>
            </div>
            <label>
              Find a problem
              <input
                value={problemSearch}
                placeholder="Topic, algorithm, statement…"
                onChange={(e) => findProblem(e.target.value)}
              />
            </label>
            <div className="wrap tracks">
              <select
                aria-label="Learning path"
                value={pathFilter}
                onChange={(e) => selectPath(e.target.value)}
              >
                <option value="All">All paths</option>
                {Object.keys(paths).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
              <select
                aria-label="Practice language"
                value={data.lang || "0"}
                onChange={(e) => save("lang", e.target.value)}
              >
                {languages.map((l, i) => (
                  <option key={l} value={i}>
                    {l}
                  </option>
                ))}
              </select>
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
                    (pathFilter === "All" ||
                      paths[pathFilter]?.includes(y.id)) &&
                    [y.name, y.problem, y.intro, groups[y.group]]
                      .join(" ")
                      .toLowerCase()
                      .includes(problemSearch.toLowerCase().trim()) &&
                    (filter === "All" || groups[y.group] === filter) &&
                    (level === "All" || level === y.level),
                )
                .map((y) => y.id),
              "solve",
            )}
            <ChallengeList query={problemSearch} data={data} />
            <h2>Preparation paths</h2>
            {pathList()}
          </div>
        ) : personal ? (
          <div className="inside">
            <h1>My Learning</h1>
            <div className="wrap">
              <p>
                {account
                  ? "Signed in as @" + account + " · synced workspace"
                  : "Guest workspace · saved for this browser"}
              </p>
              {account ? (
                <form method="post" action="/api/auth">
                  <button className="secondary">Sign out</button>
                </form>
              ) : auth ? (
                <a className="secondary" href="/api/auth?login=1">
                  Sign in with GitHub
                </a>
              ) : (
                <small>Account sync is unavailable on this deployment.</small>
              )}
            </div>
            {auth && (
              <p className="help">
                Guest notes stay separate. Sign in on another device with the
                same GitHub account. Use GitHub recovery if you lose access.
              </p>
            )}
            <p>
              <CountUp value={saved("done").length} /> checks passed · <CountUp value={saved("solved").length} />{" "}
              practice problems solved ·{" "}
              <CountUp value={Object.keys(data).filter((k) => k.startsWith("quiz-") && data[k] === "yes").length} />{" "}
              language checks passed
            </p>
            {history.length > 0 && (
              <details>
                <summary>Recent account activity at last sync</summary>
                {history.map((h, i) => (
                  <p key={i}>
                    {new Date(h.created).toLocaleDateString()} · {h.kind} ·{" "}
                    {h.topic}
                  </p>
                ))}
              </details>
            )}
            {[
              "draft",
              "passed",
              "retry",
              "input",
              "task",
              "cleared",
              "journal",
              "pin",
            ].map((k, i) => {
              const keys = Object.keys(data).filter(
                (s) => s.startsWith(k + "-") && data[s],
              );
              return keys.length ? (
                <div key={k}>
                  <h2>
                    {
                      [
                        "Experiment drafts",
                        "Examples passed",
                        "Revisit experiments",
                        "Saved experiments",
                        "Challenge drafts",
                        "Challenges passed",
                        "Lab notes",
                        "Lab bookmarks",
                      ][i]
                    }
                  </h2>
                  <div className="wrap">
                    {keys.map((s) => (
                      <a
                        className="link"
                        key={s}
                        href={
                          (k === "task" || k === "cleared"
                            ? "#challenge/"
                            : "#studio/") + s.slice(k.length + 1)
                        }
                      >
                        {s.slice(k.length + 1)} →
                      </a>
                    ))}
                  </div>
                </div>
              ) : null;
            })}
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
        ) : page === "studio" || page === "challenge" ? (
          <Studio
            key={route}
            challenge={page === "challenge"}
            id={slug}
            save={save}
            data={data}
          />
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
        ) : page === "crt" ? (
          <CrtLab />
        ) : page === "arena" ? (
          <PatternRaceLab initial={slug} />
        ) : page === "hash" ? (
          <HashLab />
        ) : page === "linkedlist" ? (
          <ListLab />
        ) : page === "queens" ? (
          <QueensLab />
        ) : page === "sorting" ? (
          <SortingLab key={slug} start={slug} />
        ) : page === "segment" ? (
          <SegmentLab />
        ) : page === "prep" ? (
          <PrepDoc doc={prepDocPath(slug)} />
        ) : page === "cheatsheets" ? (
          <CheatsheetsDoc doc={vendoredPath(slug)} />
        ) : page === "interview-questions" ? (
          <InterviewQuestionsDoc doc={vendoredPath(slug)} />
        ) : libraryRoutes.includes(page) ? (
          <Collections route={page} doc={vendoredPath(slug)} />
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
          <LanguageFocus
            key={slug + data.lang}
            initial={slug}
            lang={Number(data.lang || 0)}
            save={save}
          />
        ) : page === "languages" ? (
          <LanguageLab
            key={slug}
            initial={slug}
            lang={Number(data.lang || 0)}
            save={save}
          />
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
                <span
                  key={data["mark-" + id] ? "on" : "off"}
                  className="bookmark-pop"
                >
                  <Bookmark
                    fill={data["mark-" + id] ? "currentColor" : "none"}
                  />
                </span>
              </button>
            </div>
            <div className="wrap heading">
              <h1>{page === "lab" ? "Visual Lab" : x.name}</h1>
              <span className="grow" />
              {page === "lesson" && (
                <button
                  className="secondary"
                  onClick={() =>
                    save(
                      "revision-" + id,
                      parseRevision(data["revision-" + id])
                        ? ""
                        : JSON.stringify({ due: Date.now(), stage: 0 }),
                    )
                  }
                >
                  {parseRevision(data["revision-" + id])
                    ? "Remove from revision"
                    : "Add to revision"}
                </button>
              )}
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
                  {replay && player()}
                  <h2>Try next</h2>
                  {list([next.id], "solve")}
                </article>
                {editor()}
              </div>
            ) : page === "lab" ? (
              <>
                <div className="wrap labnav">
                  <a href="#algorithms">All visualizations</a>
                  <a href="#studio/dijkstra">Graph editor</a>
                  <a href="#sorting">Sort comparison</a>
                  <a href="#tree">Trees</a>
                  <a href="#dp">DP tables</a>
                  <a href="#queens">Backtracking</a>
                </div>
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
                            if (i !== x.answer)
                              save(
                                "revision-" + id,
                                JSON.stringify({ stage: 0, due: Date.now() }),
                              );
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
                        maxLength={40000}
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
          <Finder close={() => open(false)} save={save} go={go} />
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
