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
  cheatsheets,
  cheatsheetFiles,
  cheatsheetsSha,
  type Cheatsheet,
} from "./cheatsheets-data.ts";
import { useVendoredDoc, upstreamBlob, type Collection } from "./vendor-md";
import {
  externalCheatsheets,
  type ExternalCheatsheet,
} from "./cheatsheets-external-data.ts";

const cheatsheetsCollection: Collection = {
  name: "Cheat Sheets",
  route: "cheatsheets",
  base: "/cheatsheets/",
  sha: cheatsheetsSha,
  pinned: "2024-03-27",
  org: "Rico Sta. Cruz (devhints)",
  license:
    "MIT — see LICENSE in the vendored tree and THIRD-PARTY-NOTICES.md",
  branch: "master",
  upstream: "https://github.com/rstacruz/cheatsheets",
  files: cheatsheetFiles,
};

const csDoc = (file: string) => `#cheatsheets/${encodeURIComponent(file)}`;

const files = new Set(cheatsheetFiles);
const categories = [...new Set(cheatsheets.map((s) => s.category))].sort();
const priority = [
  "git",
  "python",
  "javascript",
  "cpp",
  "java",
  "typescript",
  "bash",
  "regex",
  "vscode",
  "react",
  "postgres",
  "docker",
  "css3",
  "html",
  "vim",
  "markdown",
];
const rank = (slug: string) =>
  priority.indexOf(slug) === -1 ? priority.length : priority.indexOf(slug);
const ordered = cheatsheets
  .slice()
  .sort(
    (a, b) => rank(a.slug) - rank(b.slug) || a.title.localeCompare(b.title),
  );
const icons: Record<string, string> = {
  python: "Py",
  javascript: "JS",
  cpp: "C+",
  java: "Ja",
  typescript: "TS",
  regex: ".*",
  vscode: "<>",
  react: "⚛",
  postgres: "Pg",
  docker: "Dk",
  html: "H5",
  css3: "#",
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
  const matches = ordered.filter(
    (s) =>
      (!saved || pins.includes(s.slug)) &&
      (!category || s.category === category) &&
      [s.title, s.category, s.slug, ...s.tags]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  const top = matches.filter((s) => priority.includes(s.slug));
  const bottom = matches.filter((s) => !priority.includes(s.slug));
  // Sheets added upstream after the MIT-era pin: metadata only (title,
  // category, tags), linking out to devhints.io — no body text is vendored
  // because upstream no longer carries a license for current content.
  const extMatches = saved
    ? []
    : externalCheatsheets.filter(
        (s) =>
          (!category || s.category === category) &&
          [s.title, s.category, s.slug, ...s.tags]
            .join(" ")
            .toLowerCase()
            .includes(q.toLowerCase().trim()),
      );
  function extLinks(list: ExternalCheatsheet[]) {
    return list.map((s) => (
      <a
        href={s.url}
        key={s.slug}
        target="_blank"
        rel="noreferrer noopener"
        aria-label={`${s.title} at devhints.io (external)`}
      >
        <span
          aria-hidden="true"
          className={
            "sheetBadge tone" + (s.title.charCodeAt(0) % 5)
          }
        >
          {s.title.slice(0, 2)}
        </span>
        <span>{s.title}</span>
        <span className="sheetExtBadge">External</span>
        <ArrowUpRight size={12} />
      </a>
    ));
  }
  function links(list: Cheatsheet[]) {
    return list.map((s) => (
      <a
        href={csDoc(s.slug + ".md")}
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
        Cheat Sheets <small>{cheatsheets.length}</small>
      </div>
      <label className="lookup">
        <Search size={15} />
        <input
          type="search"
          aria-label="Filter cheat sheets"
          placeholder="Find a sheet…"
          value={q}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches.length) {
              location.hash = csDoc(matches[0].slug + ".md");
              choose();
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
            onChange={(e) => filter(e.target.value)}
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
          onClick={() => showSaved(!saved)}
        >
          <Star fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="shelfResults">
        {q || category || saved ? (
          <>
            <h3>
              {matches.length} {saved ? "starred" : "results"}
            </h3>
            {links(matches)}
            {!!extMatches.length && (
              <>
                <h3>
                  External · newer at devhints.io ({extMatches.length})
                </h3>
                {extLinks(extMatches.slice(0, 40))}
                {extMatches.length > 40 && (
                  <small>
                    …and {extMatches.length - 40} more — refine the search.
                  </small>
                )}
              </>
            )}
          </>
        ) : (
          <>
            {!!top.length && <h3>Quick access</h3>}
            {links(top)}
            <h3>More sheets</h3>
            {links(bottom)}
            {!!extMatches.length && (
              <>
                <h3>External · newer at devhints.io</h3>
                {extLinks(extMatches.slice(0, 24))}
                <small>
                  {externalCheatsheets.length} newer sheets live upstream —
                  search above to find them.
                </small>
              </>
            )}
          </>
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
  const { state } = useVendoredDoc(cheatsheetsCollection, path);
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
            href={upstreamBlob(cheatsheetsCollection, path)}
            target="_blank"
            rel="noreferrer"
            title="View pinned source on GitHub"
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
            Source ·{" "}
            <a href={cheatsheetsCollection.upstream}>
              rstacruz/cheatsheets
            </a>{" "}
            · {cheatsheetsSha.slice(0, 10)} ·{" "}
            <a href="/cheatsheets/LICENSE">MIT</a> · Layout adapted for
            Algoground
            {["python", "javascript", "java", "cpp"].includes(sheet.slug) && (
              <a href="#languages">Language workshop →</a>
            )}
          </footer>
        </>
      )}
    </div>
  );
}

export default function CheatsheetsDoc({ doc }: { doc: string | null }) {
  const slug = (doc ?? "bash.md").replace(/\.md$/, "");
  const sheet = ordered.find((s) => s.slug === slug);
  const [{ pins, issue }, saveStars] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("ag-sheet-stars") || "[]");
      const pins = ordered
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
          Browse {cheatsheets.length} cheat sheets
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
          <Reader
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
