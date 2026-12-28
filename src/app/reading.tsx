"use client";
import { useEffect, useRef, useState } from "react";
import { trace } from "./engine";
import { StepForward, Copy, Check } from "lucide-react";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";

export function Guide({ kind }: { kind: string }) {
  const prep = kind === "prep",
    sheet = kind === "cheatsheets";
  const color = prep ? "#ffb376" : sheet ? "#84dccc" : "#b7a4ff";
  return (
    <svg
      viewBox="0 0 260 152"
      className="bookfriend"
      aria-hidden="true"
      fill="none"
      stroke="#19233b"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse
        fill={color}
        opacity=".14"
        stroke="none"
        cx="128"
        cy="134"
        rx="95"
        ry="9"
      />
      <g className="spark" stroke={color}>
        <path d="M28 46h16m-8-8v16m171-30h12m-6-6v12M61 24l-8-9M218 80l10-6" />
        <circle cx="183" cy="109" r="4" />
      </g>
      <path
        d="M102 101q-1 21-16 27t22 4M143 102q0 22 16 26t-21 5"
        stroke={color}
        strokeWidth="6"
      />
      <g className="floatbook">
        <path
          d="M92 79Q52 128 43 81M149 85Q182 111 194 71"
          stroke={color}
          strokeWidth="6"
        />
        <path d="M73 42q0-9 13-9h74l11 9v76H90q-17 0-17-14Z" fill={color} />
        <path d="M87 98h83v16H87Q70 106 87 98Z" fill="#fff6e5" />
        <path d="M97 106h71M88 34v63" />
        <g className="blink" fill="#fff">
          <circle cx="116" cy="65" r="12" />
          <circle cx="143" cy="65" r="12" />
          <path d="M128 65h3" />
          <g fill="#19233b">
            <circle cx="120" cy="66" r="3" />
            <circle cx="147" cy="66" r="3" />
          </g>
        </g>
        <path d="M124 83q6 8 13-1M105 48l10-3m20 0l10 3" />
        {prep ? (
          <path d="M69 26l54-19 56 19-56 18Z M175 28v27" fill="#6e88ff" />
        ) : sheet ? (
          <path d="M108 33V16h28v17" fill="#fff" />
        ) : (
          <path d="M96 114l14-7-14-7Zm28 0-14-7 14-7Z" fill="#ff8a72" />
        )}
        <g className="wavebook">
          {sheet ? (
            <path d="M187 83l-4-13 19-39 11 6-20 39Z" fill="#ffd672" />
          ) : (
            <>
              <circle cx="204" cy="51" r="18" fill="#e2f6ff" />
              <path d="M194 67l-11 18" strokeWidth="7" />
              <path d="M197 49q3-6 9-6" stroke="#74a9c9" />
            </>
          )}
        </g>
        <path
          d="M42 87q-16-9-11-21 4-3 8 7-4-21 4-16l4 14q11-9 8 3l-6 12Z"
          fill="#fff6e5"
        />
      </g>
    </svg>
  );
}
const matches: [RegExp, string, string][] = [
  [/binary.search/i, "Binary search", "#lab/binary"],
  [/breadth.first|\bbfs\b/i, "BFS", "#studio/bfs"],
  [/depth.first|\bdfs\b/i, "DFS", "#studio/dfs"],
  [/dijkstra|shortest.path/i, "Dijkstra", "#studio/dijkstra"],
  [/dynamic.programming|\bdp\b/i, "DP tables", "#dp"],
  [/prefix.sum/i, "Prefix sums", "#lab/prefix"],
  [/sorting|merge.sort/i, "Compare sorts", "#sorting"],
  [/linked.list/i, "Linked lists", "#linkedlist"],
  [/recursion/i, "Call tree", "#recursion"],
  [/\bstack\b/i, "Stack", "#lab/stack"],
  [/\bqueue\b/i, "Queue", "#lab/queue"],
  [/javascript|python|java\b|c\+\+/i, "Language workshop", "#languages"],
];
const collectionKinds = [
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
const series = [1, 4, 7, 9, 15, 18, 21];
const previews: Record<string, string> = {
  bubble: "Bubble sort",
  prefix: "Prefix sums",
  binary: "Find 18",
  stack: "Stack",
  queue: "Queue",
  insertion: "Insertion sort",
  linear: "Scan for 18",
};
const topics: [RegExp, string][] = [
  [/binary.search/i, "binary"],
  [/prefix.sum/i, "prefix"],
  [/insertion.sort/i, "insertion"],
  [/sorting|bubble.sort/i, "bubble"],
  [/\bstack\b/i, "stack"],
  [/\bqueue\b/i, "queue"],
  [/linear.search/i, "linear"],
];
export function ReadingBanner({
  kind,
  title,
  path = "",
  text = "",
}: {
  kind: string;
  title: string;
  path?: string;
  text?: string;
}) {
  const related =
    kind === "cheatsheets"
      ? matches.filter(
          ([, name]) =>
            name === "Language workshop" &&
            /javascript|python|java|cpp/.test(path),
        )
      : matches
          .filter(([r]) => r.test(path + " " + text.slice(0, 8000)))
          .slice(0, 3);
  const initial =
    topics.find(([r]) => r.test(path + " " + text.slice(0, 1800)))?.[1] ??
    (kind === "prep" ? "bubble" : kind === "cheatsheets" ? "prefix" : "binary");
  return (
    <header className="readhero">
      <Guide kind={kind} />
      <div>
        <small>
          {path ? "READING ROOM" : "REFERENCE LIBRARY"}　/　
          {kind === "prep"
            ? "01"
            : kind === "cheatsheets"
              ? "02"
              : kind === "interview-questions"
                ? "03"
                : collectionKinds.includes(kind)
                  ? "04"
                  : "03"}
        </small>
        <h1>{title}</h1>
        <div className="wrap">
          {related.map(([, name, url]) => (
            <a className="link" key={url} href={url}>
              {name} ↗
            </a>
          ))}
          {!path && (
            <>
              <a href="#prep">Intern prep</a>
              <a href="#cheatsheets">Cheat sheets</a>
              <a href="#interview-questions">Companies</a>
              <a href="#library">Reference library</a>
            </>
          )}
        </div>
      </div>
      <Warmup key={path + initial} initial={initial} />
    </header>
  );
}
export function Warmup({ initial }: { initial: string }) {
  const [id, choose] = useState(initial);
  const frames = trace(
    id,
    id === "binary" || id === "linear" ? series : [4, 3, 7, 1, 6],
    18,
  );
  const [i, set] = useState(0),
    [play, toggle] = useState(false);
  const frame = frames[i];
  useEffect(() => {
    if (!play) return;
    const timer = setInterval(() => set((n) => (n + 1) % frames.length), 1050);
    return () => clearInterval(timer);
  }, [play, frames.length]);
  return (
    <div className="warmup">
      <div className="row">
        <small className="grow">WARM-UP</small>
        <select
          aria-label="Warm-up exercise"
          value={id}
          onChange={(e) => {
            choose(e.target.value);
            toggle(false);
            set(0);
          }}
        >
          {Object.entries(previews).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
        <SvgPathMorphing
          size={18}
          strokeWidth={2.2}
          playing={play}
          onToggle={() => toggle(!play)}
          title={play ? "Pause warm-up" : "Play warm-up"}
        />
        <button
          aria-label="Step warm-up"
          onClick={() => {
            toggle(false);
            set((i + 1) % frames.length);
          }}
        >
          <StepForward />
        </button>
      </div>
      <div className="minicells">
        {frame.a.map((v, j) => (
          <b
            key={j}
            className={
              frame.active.includes(j)
                ? "hot"
                : frame.fixed.includes(j)
                  ? "past"
                  : ""
            }
          >
            {v}
          </b>
        ))}
      </div>
      <a className="help" href={"#lab/" + id}>
        {frame.message} ↗
      </a>
    </div>
  );
}
export function CopyBlock({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLPreElement>(null),
    [state, set] = useState("");
  return (
    <div className="copyblock">
      <button
        className="row"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(ref.current?.innerText ?? "");
            set("Copied");
          } catch {
            set("Select and copy manually");
          }
        }}
      >
        {state === "Copied" ? <Check /> : <Copy />}
        {state || "Copy"}
      </button>
      <pre ref={ref}>{children}</pre>
    </div>
  );
}
export function ReaderTools({ text }: { text: string }) {
  const [size, set] = useState(100);
  const ref = useRef<HTMLDivElement>(null);
  const [titles, update] = useState<string[]>([]);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (el)
      update(
        Array.from(
          el.querySelectorAll("article h1, article h2, article h3"),
          (h) => h.textContent || "",
        ),
      );
  }, [text]);
  return (
    <div ref={ref} className="reader-tools wrap">
      <small>
        {Math.max(1, Math.ceil(text.split(/\s+/).length / 220))} min read
      </small>
      {!!titles.length && (
        <select
          aria-label="Jump to heading"
          value=""
          onChange={(e) =>
            ref.current?.parentElement
              ?.querySelectorAll("article h1, article h2, article h3")
              [+e.target.value]?.scrollIntoView({ block: "start" })
          }
        >
          <option value="" disabled>
            Jump to section
          </option>
          {titles.map((t, i) => (
            <option key={i} value={i}>
              {t.slice(0, 65)}
            </option>
          ))}
        </select>
      )}
      {[90, 100, 115].map((n) => (
        <button
          key={n}
          aria-pressed={size === n}
          onClick={() => {
            set(n);
            ref.current?.parentElement?.style.setProperty(
              "--read-size",
              n * 0.16 + "px",
            );
          }}
        >
          {n}%
        </button>
      ))}
      <button onClick={() => window.scrollTo(0, 0)}>Top ↑</button>
    </div>
  );
}
