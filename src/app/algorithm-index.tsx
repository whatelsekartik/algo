"use client";
import { MotionConfig } from "motion/react";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, LayoutGrid, Rows3, Search, X } from "lucide-react";
import { experiments } from "./studio/registry";
import { algorithms } from "./algorithms";
import { LabPreviews } from "./lab-previews";
import {
  LabThumb,
  thumbKindForFamily,
  thumbKindForMode,
  type ThumbKind,
} from "./lab-thumbnails";

type FamilyId =
  | "array" | "searching" | "sorting" | "linked-list" | "stack-queue"
  | "tree" | "graph" | "recursion" | "backtracking"
  | "dynamic-programming" | "strings" | "hash-table" | "greedy"
  | "number-theory" | "geometry";

const FAMILIES: { id: FamilyId; label: string; hint: string }[] = [
  { id: "array", label: "Arrays & memory", hint: "Cells, ranges and accumulation" },
  { id: "searching", label: "Searching", hint: "Halving and scanning ranges" },
  { id: "sorting", label: "Sorting", hint: "Order the elements, compare the cost" },
  { id: "linked-list", label: "Linked lists", hint: "Nodes joined by references" },
  { id: "stack-queue", label: "Stacks & queues", hint: "Last-in-first-out and first-in-first-out" },
  { id: "tree", label: "Trees & heaps", hint: "Hierarchy, rotation and priority" },
  { id: "graph", label: "Graphs", hint: "Traverse, weigh and connect networks" },
  { id: "recursion", label: "Recursion", hint: "Calls that wait for subcalls" },
  { id: "backtracking", label: "Backtracking", hint: "Choose, recurse, undo" },
  { id: "dynamic-programming", label: "Dynamic programming", hint: "Reuse smaller answers" },
  { id: "strings", label: "Strings", hint: "Matching, prefixes and tries" },
  { id: "hash-table", label: "Hashing", hint: "Keys, buckets and collisions" },
  { id: "greedy", label: "Greedy", hint: "Best local choice, taken now" },
  { id: "number-theory", label: "Number theory & maths", hint: "Primes, gcd and bitwise tricks" },
  { id: "geometry", label: "Computational geometry", hint: "Points, hulls and orientation" },
];

const familyLabel = (id: string) =>
  FAMILIES.find((f) => f.id === id)?.label ?? id;

function experimentFamily(category: string): FamilyId {
  const c = category.toLowerCase();
  if (c.includes("graph") || c.includes("island") || c.includes("topolog")) return "graph";
  if (c.includes("dynamic") || c.includes("knapsack")) return "dynamic-programming";
  if (c.includes("tree") || c.includes("heap")) return "tree";
  if (c.includes("stack") || c.includes("queue")) return "stack-queue";
  if (c.includes("string") || c.includes("trie")) return "strings";
  if (c.includes("hash")) return "hash-table";
  if (c.includes("search") || c.includes("binary")) return "searching";
  if (c.includes("recursion")) return "recursion";
  if (c.includes("backtrack") || c.includes("subset") || c.includes("permutation")) return "backtracking";
  if (c.includes("geometry")) return "geometry";
  if (c.includes("greedy")) return "greedy";
  if (c.includes("number") || c.includes("bitwise")) return "number-theory";
  if (c.includes("list") || c.includes("link")) return "linked-list";
  return "array";
}

type Item = {
  key: string;
  name: string;
  summary: string;
  href: string;
  family: FamilyId;
  kind: ThumbKind;
  time: string;
  space: string;
  badge: "Editable" | "Guided";
  haystack: string;
};

const ITEMS: Item[] = [
  ...algorithms.map((a) => ({
    key: "lab:" + a.id,
    name: a.name,
    summary: a.summary,
    href: a.route === "#sorting" ? a.route + "/" + a.id : a.route,
    family: a.family as FamilyId,
    kind: thumbKindForFamily(a.family),
    time: a.time,
    space: a.space,
    badge: "Guided" as const,
    haystack: `${a.name} ${a.summary} ${familyLabel(a.family)} ${a.time} ${a.space} guided reference trace`.toLowerCase(),
  })),
  ...experiments.map((x) => ({
    key: "studio:" + x.id,
    name: x.name,
    summary: x.description,
    href: "#studio/" + x.id,
    family: experimentFamily(x.category),
    kind: thumbKindForMode(x.mode),
    time: x.complexity.time,
    space: x.complexity.space,
    badge: "Editable" as const,
    haystack: `${x.name} ${x.description} ${x.mechanics} ${x.category} ${familyLabel(experimentFamily(x.category))} ${x.complexity.time} ${x.complexity.space} editable experiment`.toLowerCase(),
  })),
];

const BUCKETS: { id: string; label: string; test: (t: string) => boolean }[] = [
  { id: "any", label: "Any complexity", test: () => true },
  { id: "constant", label: "O(1) — constant", test: (t) => /O\(1\)/.test(t) },
  {
    id: "log",
    label: "Logarithmic",
    test: (t) => /log/.test(t) && !/O\(n[^)]*log/.test(t),
  },
  { id: "linear", label: "O(n) — linear", test: (t) => /O\(n\)/.test(t) },
  { id: "nlogn", label: "O(n log n)", test: (t) => /log/.test(t) && /O\(n/.test(t) },
  { id: "quadratic", label: "Quadratic or worse polynomial", test: (t) => /n²|n\^2|n³|n\^3/.test(t) },
  { id: "exponential", label: "Exponential / factorial", test: (t) => /2\^|φ|n!/.test(t) },
];

const BOOKMARK_KEY = "algoground-lab-bookmarks-v1";
const RECENT_KEY = "algoground-lab-recent-v1";

function readKeys(key: string): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(raw) ? raw.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export default function AlgorithmIndex() {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<string>("All");
  const [capability, setCapability] = useState<string>("All");
  const [bucket, setBucket] = useState("any");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [savedOnly, setSavedOnly] = useState(false);
  const [recentOnly, setRecentOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    // Hydrate browser-only bookmarks after first paint so server and first
    // client render agree; the deferred callback also keeps React's
    // set-state-in-effect rule satisfied.
    const frame = requestAnimationFrame(() => {
      setBookmarks(readKeys(BOOKMARK_KEY));
      setRecent(readKeys(RECENT_KEY));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of ITEMS) map.set(item.family, (map.get(item.family) ?? 0) + 1);
    return map;
  }, []);

  const q = query.trim().toLowerCase();
  const bucketTest = BUCKETS.find((b) => b.id === bucket)?.test ?? (() => true);
  const filtered = useMemo(
    () =>
      ITEMS.filter((item) => {
        if (family !== "All" && item.family !== family) return false;
        if (capability === "Editable" && item.badge !== "Editable") return false;
        if (capability === "Guided" && item.badge !== "Guided") return false;
        if (!bucketTest(item.time)) return false;
        if (savedOnly && !bookmarks.includes(item.key)) return false;
        if (recentOnly && !recent.includes(item.key)) return false;
        return !q || item.haystack.includes(q);
      }),
    [family, capability, bucketTest, savedOnly, recentOnly, bookmarks, recent, q],
  );

  const groups = useMemo(() => {
    const map = new Map<FamilyId, Item[]>();
    for (const item of filtered) {
      const list = map.get(item.family) ?? [];
      list.push(item);
      map.set(item.family, list);
    }
    return FAMILIES.filter((f) => map.has(f.id)).map((f) => ({
      family: f,
      items: map.get(f.id)!,
    }));
  }, [filtered]);

  const hasFilters =
    q !== "" || family !== "All" || capability !== "All" ||
    bucket !== "any" || savedOnly || recentOnly;

  function reset() {
    setQuery("");
    setFamily("All");
    setCapability("All");
    setBucket("any");
    setSavedOnly(false);
    setRecentOnly(false);
  }

  function toggleBookmark(key: string) {
    setBookmarks((prev) => {
      const next = prev.includes(key)
        ? prev.filter((k) => k !== key)
        : [key, ...prev];
      try {
        localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      } catch {
        // Storage unavailable; bookmarks simply last for this visit.
      }
      return next;
    });
  }

  function remember(key: string) {
    setRecent((prev) => {
      const next = [key, ...prev.filter((k) => k !== key)].slice(0, 12);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // See toggleBookmark.
      }
      return next;
    });
  }

  // Card layout is carried by inline styles (plus the long-standing
  // .algorithm-card classes) rather than newly-minted CSS, so the gallery
  // renders correctly even if a browser is holding an older stylesheet.
  // Thumbnails are deliberately quiet: a thin muted strip, not a filled
  // hero — the ten animated previews above carry the visual showcase.
  function card(item: Item) {
    const saved = bookmarks.includes(item.key);
    return (
      <article
        className="algorithm-card lab-card"
        key={item.key}
        style={{ position: "relative", padding: 0, overflow: "hidden", gap: 0 }}
      >
        <a
          href={item.href}
          onClick={() => remember(item.key)}
          aria-label={`${item.name} — ${item.badge} visualization`}
          style={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            color: "inherit",
            textDecoration: "none",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: "block",
              height: 54,
              overflow: "hidden",
              lineHeight: 0,
              opacity: 0.5,
              filter: "saturate(0.35) brightness(0.85)",
              borderBottom: "1px solid var(--line)",
              background: "var(--bg)",
            }}
          >
            <LabThumb kind={item.kind} seed={item.key} />
          </span>
          <span
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              padding: "12px 14px 40px",
              flex: 1,
              minWidth: 0,
            }}
          >
            <strong style={{ display: "block", fontSize: 15, lineHeight: 1.3 }}>
              {item.name}
            </strong>
            <span
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                color: "var(--muted)",
                fontSize: 13,
                lineHeight: 1.5,
              }}
            >
              {item.summary}
            </span>
            <span
              style={{
                marginTop: "auto",
                paddingTop: 8,
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <code style={{ color: "var(--blue)", fontSize: 12.5 }}>{item.time}</code>
              <small style={{ color: "var(--dim)", fontSize: 11.5 }}>
                {item.space} space · {familyLabel(item.family)}
              </small>
            </span>
          </span>
          <span
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              fontSize: 10,
              fontWeight: 650,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              padding: "3px 8px",
              borderRadius: 999,
              background: "var(--panel)",
              border: "1px solid var(--line2)",
              color: item.badge === "Editable" ? "var(--blue)" : "var(--muted)",
              pointerEvents: "none",
            }}
          >
            {item.badge}
          </span>
        </a>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${item.name} bookmark` : `Bookmark ${item.name}`}
          title={saved ? "Remove bookmark" : "Bookmark experiment"}
          onClick={() => toggleBookmark(item.key)}
          style={{
            position: "absolute",
            right: 10,
            bottom: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 32,
            height: 32,
            borderRadius: 6,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: saved ? "var(--blue)" : "var(--muted)",
          }}
        >
          <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
        </button>
      </article>
    );
  }

  function row(item: Item) {
    const saved = bookmarks.includes(item.key);
    return (
      <li
        key={item.key}
        style={{ position: "relative", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center" }}
      >
        <a
          href={item.href}
          onClick={() => remember(item.key)}
          aria-label={`${item.name} — ${item.badge} visualization`}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            flex: 1,
            minWidth: 0,
            padding: "8px 44px 8px 10px",
            color: "inherit",
            textDecoration: "none",
            minHeight: 52,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              flex: "none",
              width: 64,
              height: 32,
              overflow: "hidden",
              lineHeight: 0,
              opacity: 0.5,
              filter: "saturate(0.35) brightness(0.85)",
              border: "1px solid var(--line)",
              borderRadius: 4,
              background: "var(--bg)",
            }}
          >
            <LabThumb kind={item.kind} seed={item.key} />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ display: "block", fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {item.name}
            </strong>
            <small style={{ display: "block", color: "var(--muted)", fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {item.summary}
            </small>
          </span>
          <code style={{ color: "var(--blue)", fontSize: 12, whiteSpace: "nowrap" }}>{item.time}</code>
          <span
            style={{
              flex: "none",
              fontSize: 10,
              fontWeight: 650,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              padding: "3px 8px",
              borderRadius: 999,
              border: "1px solid var(--line2)",
              color: item.badge === "Editable" ? "var(--blue)" : "var(--muted)",
            }}
          >
            {item.badge}
          </span>
        </a>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${item.name} bookmark` : `Bookmark ${item.name}`}
          title={saved ? "Remove bookmark" : "Bookmark experiment"}
          onClick={() => toggleBookmark(item.key)}
          style={{
            position: "absolute",
            right: 8,
            top: "50%",
            transform: "translateY(-50%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 32,
            height: 32,
            borderRadius: 6,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: saved ? "var(--blue)" : "var(--muted)",
          }}
        >
          <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
        </button>
      </li>
    );
  }

  return (
    <div className="workspace algorithms-page">
      <div className="crumb">
        <a href="#lab/bubble">Visual Lab</a> / Algorithm index
      </div>
      <div className="graph-intro">
        <div>
          <small>VISUAL LAB · {ITEMS.length} EXPERIMENTS</small>
          <MotionConfig reducedMotion="user">
            <h1>
              Visual{" "}
              <PointerHighlight containerClassName="inline-block align-baseline">
                <span>Lab</span>
              </PointerHighlight>
            </h1>
          </MotionConfig>
          <p>
            Guided labs play a reference trace. Editable experiments run your
            own JavaScript against an instrumented problem — change the input
            and predict the next step before you press play.
          </p>
        </div>
        <a className="secondary" href="#practice/patterns">
          Explore the Pattern lab →
        </a>
      </div>

      {!hasFilters && <LabPreviews />}

      <div className="lab-toolbar panel">
        <label className="lab-search">
          <Search size={16} aria-hidden="true" />
          <input
            aria-label="Search visualizations"
            placeholder="Search name, family or complexity — e.g. “dijkstra”, “O(n log n)”…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X size={16} />
            </button>
          )}
        </label>
        <div className="lab-tools">
          <select
            aria-label="Filter by capability"
            value={capability}
            onChange={(e) => setCapability(e.target.value)}
          >
            <option value="All">All types</option>
            <option value="Editable">Editable experiments</option>
            <option value="Guided">Guided labs</option>
          </select>
          <select
            aria-label="Filter by complexity"
            value={bucket}
            onChange={(e) => setBucket(e.target.value)}
          >
            {BUCKETS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={"secondary" + (savedOnly ? " lab-chip-on" : "")}
            aria-pressed={savedOnly}
            onClick={() => setSavedOnly((v) => !v)}
          >
            <Bookmark size={14} /> Bookmarked
            {bookmarks.length > 0 ? ` (${bookmarks.length})` : ""}
          </button>
          <button
            type="button"
            className={"secondary" + (recentOnly ? " lab-chip-on" : "")}
            aria-pressed={recentOnly}
            onClick={() => setRecentOnly((v) => !v)}
          >
            Recently opened
          </button>
          <span className="lab-viewtoggle" role="group" aria-label="Result layout">
            <button
              type="button"
              aria-pressed={view === "grid"}
              aria-label="Grid view"
              title="Grid view"
              onClick={() => setView("grid")}
              className={view === "grid" ? "lab-view-on" : ""}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              aria-pressed={view === "list"}
              aria-label="Compact list view"
              title="Compact list view"
              onClick={() => setView("list")}
              className={view === "list" ? "lab-view-on" : ""}
            >
              <Rows3 size={16} />
            </button>
          </span>
        </div>
        <small className="lab-count" role="status">
          {filtered.length} of {ITEMS.length} visualizations
          {hasFilters && (
            <button type="button" className="link lab-reset" onClick={reset}>
              Reset filters
            </button>
          )}
        </small>
      </div>

      <div className="lab-layout">
        <aside className="lab-families" aria-label="Algorithm families">
          <label className="lab-family-select">
            <span>Family</span>
            <select
              aria-label="Filter by family"
              value={family}
              onChange={(e) => setFamily(e.target.value)}
            >
              <option value="All">All families</option>
              {FAMILIES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label} ({counts.get(f.id) ?? 0})
                </option>
              ))}
            </select>
          </label>
          <div className="lab-family-list" role="group" aria-label="Filter by family">
            <button
              type="button"
              aria-pressed={family === "All"}
              className={family === "All" ? "lab-family-on" : ""}
              onClick={() => setFamily("All")}
            >
              <span>All families</span>
              <small>{ITEMS.length}</small>
            </button>
            {FAMILIES.map((f) => {
              const count = counts.get(f.id) ?? 0;
              if (!count) return null;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={family === f.id}
                  className={family === f.id ? "lab-family-on" : ""}
                  onClick={() => setFamily(f.id)}
                >
                  <span>
                    {f.label}
                    <small className="lab-family-hint">{f.hint}</small>
                  </span>
                  <small>{count}</small>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="lab-results">
          {groups.map(({ family: f, items }) => (
            <section key={f.id} aria-labelledby={"labfam-" + f.id}>
              <h2 id={"labfam-" + f.id} className="vendor-category">
                {f.label} <small>{items.length}</small>
              </h2>
              {view === "grid" ? (
                <div className="lab-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(248px, 1fr))", gap: 12 }}>{items.map(card)}</div>
              ) : (
                <ul className="lab-rowlist" style={{ listStyle: "none", margin: 0, padding: 0, border: "1px solid var(--line)", borderRadius: 8, overflow: "hidden", background: "var(--panel)" }}>{items.map(row)}</ul>
              )}
            </section>
          ))}
          {!filtered.length && (
            <div className="lab-empty panel">
              <h2>No visualizations match those filters</h2>
              <p>
                {savedOnly && !bookmarks.length
                  ? "Nothing is bookmarked yet — use the bookmark control on any card to keep it here."
                  : recentOnly && !recent.length
                    ? "Nothing opened yet in this browser. Open an experiment and it will appear here."
                    : `Try a different spelling, or clear filters to browse all ${ITEMS.length} visualizations.`}
              </p>
              <button type="button" className="secondary" onClick={reset}>
                Reset filters
              </button>
            </div>
          )}
          <p className="help">
            Guided labs play built-in reference traces. Editable experiments
            record the run of your own JavaScript hooks — the trace you see is
            the execution you produced.
          </p>
        </div>
      </div>
    </div>
  );
}
