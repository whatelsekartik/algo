"use client";
import { MotionConfig } from "motion/react";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import { Guide, Warmup } from "./reading";
import { useMemo, useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  Search,
  Star,
  Printer,
  GitBranch,
  PanelLeft,
  X,
  Keyboard,
  Database,
  ChevronDown,
  BookOpen,
  RotateCcw,
  ListFilter,
  Columns2,
  Rows3,
  Terminal,
  ChevronsUp,
} from "lucide-react";
import { splitSheet, matchBlock, slugify } from "./sheet-model";
import { SheetBlock } from "./sheet-block";
import {
  cheatsheetFiles,
  cheatsheetsSha,
  type Cheatsheet,
} from "./cheatsheets-data.ts";
import { upstreamBlob, type Collection } from "./vendor-md";
import {
  catalog,
  type Sheet,
  categories,
  filterSheets,
  localPath,
  originalSlugs,
  sheetLink,
  sheetsBySlug,
  topSlugs,
} from "./sheet-catalog.ts";
import { loadSheet, preloadTopSheets } from "./sheet-loader.ts";

const cheatsheetsCollection: Collection = {
  name: "Cheat Sheets",
  route: "cheatsheets",
  base: "/cheatsheets/",
  sha: cheatsheetsSha,
  pinned: "2024-03-27",
  org: "Rico Sta. Cruz (devhints)",
  license: "MIT — see LICENSE in the vendored tree and THIRD-PARTY-NOTICES.md",
  branch: "master",
  upstream: "https://github.com/rstacruz/cheatsheets",
  files: cheatsheetFiles,
};

const files = new Set(catalog.map((s) => s.slug + ".md"));
const batch = topSlugs.length;

const icons: Record<string, string> = {
  python: "Py",
  javascript: "JS",
  cpp: "C+",
  java: "Ja",
  typescript: "TS",
  regexp: ".*",
  vscode: "<>",
  react: "⚛",
  postgresql: "Pg",
  docker: "Dk",
  html: "H5",
  css: "#",
  markdown: "M↓",
};
function Badge({ s }: { s: Cheatsheet }) {
  const label = icons[s.slug];
  const Icon =
    s.slug === "git"
      ? GitBranch
      : s.category === "Keyboard Shortcuts"
        ? Keyboard
        : s.category === "Database"
          ? Database
          : s.slug === "bash"
            ? Terminal
            : null;
  return (
    <span
      aria-hidden="true"
      className={
        "sheetBadge tone" + (s.title.charCodeAt(0) % 5) + " bs-" + s.slug
      }
    >
      {Icon ? <Icon /> : (label ?? s.title.slice(0, 2))}
    </span>
  );
}
function Shelf({
  slug,
  pins,
  choose,
}: {
  slug: string;
  pins: string[];
  choose: () => void;
}) {
  const [q, search] = useState(""),
    [category, filter] = useState(""),
    [saved, showSaved] = useState(false);
  const [limit, setLimit] = useState(batch);
  const results = useRef<HTMLDivElement>(null);
  function restart() {
    setLimit(batch);
    if (results.current) results.current.scrollTop = 0;
  }
  const matches = useMemo(
    () => filterSheets(q, category, saved ? pins : null),
    [q, category, saved, pins],
  );
  const browsing = !q.trim() && !category && !saved;
  const shown = matches.slice(0, limit);
  function links(list: Cheatsheet[]) {
    return list.map((s) => (
      <a
        href={sheetLink(s.slug)}
        title={s.title}
        key={s.slug}
        aria-current={slug === s.slug ? "page" : undefined}
        onClick={() => {
          choose();
          window.scrollTo(0, 0);
        }}
      >
        <Badge s={s} />
        <span>{s.title}</span>
        {pins.includes(s.slug) && <Star size={13} fill="currentColor" />}
      </a>
    ));
  }
  return (
    <div className="sheetShelf">
      <div className="shelfName">
        <BookOpen size={17} />
        Cheat Sheets <small>{catalog.length}</small>
      </div>
      <label className="lookup">
        <Search size={15} />
        <input
          type="search"
          aria-label="Filter cheat sheets"
          placeholder="Find a sheet…"
          value={q}
          onChange={(e) => {
            restart();
            search(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches.length) {
              location.hash = sheetLink(matches[0].slug);
              choose();
              window.scrollTo(0, 0);
            }
          }}
        />
      </label>
      <div className="shelfActions">
        <label>
          <ListFilter size={14} />
          <select
            aria-label="Category"
            value={category}
            onChange={(e) => {
              restart();
              filter(e.target.value);
            }}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <ChevronDown size={13} />
        </label>
        <button
          title="Starred sheets"
          aria-pressed={saved}
          onClick={() => {
            restart();
            showSaved(!saved);
          }}
        >
          <Star fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="shelfResults" ref={results}>
        <h3 aria-live="polite">
          {browsing
            ? "Top 100 · Editor picks"
            : matches.length +
              (saved
                ? " starred"
                : matches.length === 1
                  ? " result"
                  : " results")}
        </h3>
        {links(shown.slice(0, batch))}
        {shown.length > batch && (
          <>
            {browsing && <h3>All other sheets · A–Z</h3>}
            {links(shown.slice(batch))}
          </>
        )}
        {limit < matches.length && (
          <button
            type="button"
            className="moreSheets"
            onClick={() => setLimit((n) => n + batch)}
          >
            Show {Math.min(batch, matches.length - limit)} more{" "}
            <ChevronDown size={14} />
          </button>
        )}
        {!matches.length && (
          <div className="refEmpty">
            {saved
              ? "No matching stars. Star a sheet to save it here."
              : "No matching sheets."}
            <button
              onClick={() => {
                search("");
                filter("");
                showSaved(false);
                restart();
              }}
            >
              Show all
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
function LiveReader({
  sheet,
  url,
  pinned,
  toggle,
}: {
  sheet: Cheatsheet;
  url: string;
  pinned: boolean;
  toggle: () => void;
}) {
  const [version, retry] = useState(0);
  const [loading, setLoading] = useState(true);
  return (
    <section className="sheetReader">
      <div className="sheetHead">
        <Badge s={sheet} />
        <div className="sheetName">
          <h1>{sheet.title}</h1>
          <small>{sheet.category} · Live from Devhints</small>
        </div>
        <div className="sheetActions">
          <button
            title={pinned ? "Remove star" : "Star this sheet"}
            aria-pressed={pinned}
            onClick={toggle}
          >
            <Star fill={pinned ? "currentColor" : "none"} />
          </button>
          <button
            title="Reload sheet"
            onClick={() => {
              setLoading(true);
              retry((n) => n + 1);
            }}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
      <div className="sheetLiveInfo">
        <span role="status">
          {loading
            ? "Loading sheet…"
            : "Use your browser’s Find to search this sheet."}
        </span>
        <a href={url} target="_blank" rel="noopener noreferrer">
          Source <ArrowUpRight size={14} />
        </a>
      </div>
      <iframe
        key={version}
        title={sheet.title + " on Devhints"}
        src={url}
        className="sheetFrame"
        referrerPolicy="no-referrer"
        sandbox="allow-scripts"
        onLoad={() => setLoading(false)}
      />
      <p className="sheetFooter">
        If the live page is unavailable, retry or use the source link above.{" "}
        <a href="#cheatsheets">Back to the library</a>
      </p>
    </section>
  );
}

function Reader({
  sheet,
  pinned,
  toggle,
}: {
  sheet: Cheatsheet;
  pinned: boolean;
  toggle: () => void;
}) {
  const path = sheet.slug + ".md";
  const original = originalSlugs.has(sheet.slug);
  const [state, setState] = useState<{
    status: "loading" | "done" | "error";
    text: string;
  }>({ status: "loading", text: "" });
  useEffect(() => {
    const ctrl = new AbortController();
    loadSheet(sheet.slug, ctrl.signal)
      .then((text) => {
        if (!ctrl.signal.aborted) setState({ status: "done", text });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setState({ status: "error", text: "" });
      });
    return () => ctrl.abort();
  }, [sheet.slug]);
  const [q, search] = useState(""),
    [chapter, select] = useState(""),
    [wide, change] = useState(false),
    [size, zoom] = useState("100");
  const input = useRef<HTMLInputElement>(null);
  const blocks = useMemo(() => splitSheet(state.text), [state.text]);
  const chapters = Array.from(new Set(blocks.map((b) => b.group)));
  const filtered = blocks
    .filter((b) => !chapter || chapter === b.group)
    .map((block) => ({ block, body: matchBlock(block, q) }))
    .filter((x) => x.body);
  const marks = useMemo(() => {
    const ids = new Map<string, number>();
    for (const b of blocks)
      for (const name of [b.group, b.title]) {
        const id = slugify(name);
        if (!ids.has(id)) ids.set(id, b.index);
      }
    return ids;
  }, [blocks]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !(e.target as Element)?.closest(
          'input,textarea,select,[contenteditable="true"],dialog,.modal',
        )
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  function reset() {
    search("");
    select("");
    window.scrollTo(0, 0);
  }
  return (
    <div className="sheetReader">
      <div className="sheetHead">
        <Badge s={sheet} />
        <div className="sheetName">
          <MotionConfig reducedMotion="user">
            <h1>
              {sheet.title}{" "}
              <PointerHighlight containerClassName="inline-block align-baseline">
                <span>cheat sheet</span>
              </PointerHighlight>
            </h1>
          </MotionConfig>
          <small>
            {sheet.category} <span> / </span> {blocks.length} topics
          </small>
        </div>
        <div className="sheetActions">
          <button
            title={pinned ? "Remove star" : "Star this sheet"}
            aria-pressed={pinned}
            onClick={toggle}
          >
            <Star fill={pinned ? "currentColor" : "none"} />
          </button>
          <button title="Print visible topics" onClick={() => window.print()}>
            <Printer />
          </button>
          <a
            className="prep-upstream"
            href={
              original
                ? "/" + localPath(sheet.slug)
                : upstreamBlob(cheatsheetsCollection, path)
            }
            target="_blank"
            rel="noreferrer"
            title={
              original
                ? "View original Markdown"
                : "View pinned source on GitHub"
            }
          >
            <span>Source</span>
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      {state.status === "loading" ? (
        <p role="status">Loading {sheet.title}…</p>
      ) : state.status === "error" ? (
        <p role="alert">
          Cannot load the sheet.{" "}
          <button className="link" onClick={() => location.reload()}>
            Retry
          </button>
        </p>
      ) : (
        <>
          <div className="sheetTools">
            <label className="lookup">
              <Search size={17} />
              <input
                ref={input}
                type="search"
                value={q}
                placeholder={
                  "Search " + sheet.title + " commands, examples, and shortcuts"
                }
                aria-label="Search this sheet"
                onChange={(e) => search(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    search("");
                    input.current?.blur();
                  }
                }}
              />
              {q ? (
                <small aria-live="polite">{filtered.length} topics</small>
              ) : (
                <kbd>/</kbd>
              )}
            </label>
            <select
              className="sheetZoom"
              aria-label="Reference text size"
              value={size}
              onChange={(e) => zoom(e.target.value)}
            >
              {["90", "100", "115", "130"].map((n) => (
                <option key={n} value={n}>
                  {n}%
                </option>
              ))}
            </select>
            <div className="sheetView">
              <button
                title="Grid view"
                aria-pressed={!wide}
                onClick={() => change(false)}
              >
                <Columns2 />
              </button>
              <button
                title="Single column"
                aria-pressed={wide}
                onClick={() => change(true)}
              >
                <Rows3 />
              </button>
            </div>
            <button
              className="goUp"
              title="Back to top"
              onClick={() => window.scrollTo(0, 0)}
            >
              <ChevronsUp />
            </button>
          </div>
          <div className="chapterBar">
            <div className="chapterTabs">
              {["", ...chapters].slice(0, 6).map((c) => (
                <button
                  key={c}
                  aria-pressed={chapter === c}
                  onClick={() => select(c)}
                >
                  {c || "All topics"}
                </button>
              ))}
            </div>
            <select
              aria-label="Filter section"
              value={chapter}
              onChange={(e) => select(e.target.value)}
              className={chapters.length > 5 ? "manyChapters" : ""}
            >
              <option value="">All sections</option>
              {chapters.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              aria-label="Jump to heading"
              value=""
              onChange={(e) =>
                document
                  .getElementById("entry-" + e.target.value)
                  ?.scrollIntoView({ block: "start" })
              }
            >
              <option value="" disabled>
                Jump to topic
              </option>
              {filtered.map(({ block: b }) => (
                <option key={b.index} value={b.index}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>
          {!filtered.length && (
            <div className="refEmpty">
              No matching topics.{" "}
              <button onClick={reset}>
                <RotateCcw size={14} />
                Reset filters
              </button>
            </div>
          )}
          <div
            className={"sheetGrid" + (wide ? " readingWidth" : "")}
            style={{ fontSize: (13 * Number(size)) / 100 }}
          >
            {filtered.map(({ block, body }) => (
              <SheetBlock
                key={block.index}
                block={block}
                body={body}
                collection={cheatsheetsCollection}
                files={files}
                path={path}
                marks={marks}
              />
            ))}
          </div>
          <footer className="sheetFooter">
            {original ? (
              <span>Written for Algoground</span>
            ) : (
              <>
                Source ·{" "}
                <a href={cheatsheetsCollection.upstream}>
                  rstacruz/cheatsheets
                </a>{" "}
                · {cheatsheetsSha.slice(0, 10)} ·{" "}
                <a href="/cheatsheets/LICENSE">MIT</a> · Layout adapted for
                Algoground
              </>
            )}
            {["python", "javascript", "java", "cpp"].includes(sheet.slug) && (
              <a href="#languages">Language workshop →</a>
            )}
          </footer>
        </>
      )}
    </div>
  );
}

function SheetView({
  sheet,
  pinned,
  toggle,
}: {
  sheet: Sheet;
  pinned: boolean;
  toggle: () => void;
}) {
  const [remote, selectRemote] = useState(false);
  const url = sheet.live || (remote && sheet.alternate);
  return (
    <>
      {sheet.alternate && (
        <div className="sheetEditions" role="group" aria-label="Sheet edition">
          <button aria-pressed={!remote} onClick={() => selectRemote(false)}>
            Algoground
          </button>
          <button aria-pressed={remote} onClick={() => selectRemote(true)}>
            Devhints
          </button>
        </div>
      )}
      {url ? (
        <LiveReader sheet={sheet} url={url} pinned={pinned} toggle={toggle} />
      ) : (
        <Reader sheet={sheet} pinned={pinned} toggle={toggle} />
      )}
    </>
  );
}

export default function CheatsheetsDoc({ doc }: { doc: string | null }) {
  const slug = (doc ?? "bash.md").replace(/\.md$/, "");
  const sheet = sheetsBySlug.get(slug);
  useEffect(() => {
    void preloadTopSheets().catch(() => {
      /* Reader can fall back to individual files. */
    });
  }, []);
  const [{ pins, issue }, saveStars] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("ag-sheet-stars") || "[]");
      const pins = catalog
        .filter((x) => Array.isArray(raw) && raw.includes(x.slug))
        .map((x) => x.slug);
      return { pins, issue: false };
    } catch {
      return { pins: [] as string[], issue: true };
    }
  });
  const dialog = useRef<HTMLDialogElement>(null);
  function toggle() {
    const next = pins.includes(slug)
      ? pins.filter((p) => p !== slug)
      : [...pins, slug];
    try {
      localStorage.setItem("ag-sheet-stars", JSON.stringify(next));
      saveStars({ pins: next, issue: false });
    } catch {
      saveStars({ pins: next, issue: true });
      return;
    }
  }
  return (
    <div className="sheetDesk">
      <aside className="sheetLeft">
        <Shelf slug={slug} pins={pins} choose={() => {}} />
        <details className="sheetExtras">
          <summary>
            <Guide kind="cheatsheets" />
            Practice break
          </summary>
          <Warmup initial="prefix" />
        </details>
      </aside>
      <div className="sheetMain">
        <button
          className="sheetBrowse"
          onClick={() => dialog.current?.showModal()}
        >
          <PanelLeft />
          Browse {catalog.length} cheat sheets
          <ChevronDown />
        </button>
        <dialog aria-label="Browse cheat sheets" ref={dialog}>
          <button title="Close library" onClick={() => dialog.current?.close()}>
            <X />
          </button>
          <Shelf
            slug={slug}
            pins={pins}
            choose={() => dialog.current?.close()}
          />
        </dialog>
        {issue && (
          <small role="status">
            Stars are temporary while browser storage is disabled.
          </small>
        )}
        {sheet ? (
          <SheetView
            key={slug}
            sheet={sheet}
            pinned={pins.includes(slug)}
            toggle={toggle}
          />
        ) : (
          <div className="refEmpty">
            Sheet unavailable. <a href="#cheatsheets">Open the library</a>
          </div>
        )}
        <details className="sheetExtras mobileBreak">
          <summary>
            <Guide kind="cheatsheets" />
            Practice break
          </summary>
          <Warmup initial="prefix" />
        </details>
      </div>
    </div>
  );
}
