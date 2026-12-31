"use client";
import { useState, useEffect } from "react";
import { Bookmark, Check, Circle } from "lucide-react";
import dynamic from "next/dynamic";
import type { Store } from "../editor";
import list from "./list.json";
import { topics, status, due, activitySummary } from "./model";
const Solve = dynamic(() => import("./solve"), {
  loading: () => <p>Opening editor…</p>,
});
export default function Hundred({
  route,
  data,
  save,
}: Store & { route: string }) {
  const [, part, arg] = route.split("/");
  const [q, query] = useState(""),
    [level, filter] = useState("All levels"),
    [mode, show] = useState(
      part === "review"
        ? "Due"
        : part === "notes"
          ? "Notes"
          : part === "saved"
            ? "Saved"
            : "All",
    ),
    [topic, choose] = useState(part === "topic" ? Number(arg) : -1);
  const [now, tick] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);
  const selected = list.find((x) => String(x.id) === part);
  if (selected)
    return (
      <Solve
        start={arg === "round" ? Number(route.split("/")[3]) : 0}
        item={selected}
        data={data}
        save={save}
      />
    );
  const { days, streak } = activitySummary(data, now);
  const solved = list.filter((x) => data["hs-" + x.id]);
  const review = list.filter((x) => due(data, x.id, now));
  const rows = list.filter(
    (x) =>
      (topic === -1 || topic === x.group) &&
      (level === "All levels" || x.level === level) &&
      (mode === "All" ||
        mode === status(data, x.id) ||
        (mode === "Due" && review.includes(x)) ||
        (mode === "Saved" && data["hb-" + x.id]) ||
        (mode === "Notes" && data["hn-" + x.id])) &&
      (x.id + " " + x.title + " " + topics[x.group][0])
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  const next = rows.find((x) => !data["hs-" + x.id]) ?? rows[0];
  return (
    <div className="ag100 ag-grid">
      <nav aria-label="Topics">
        <a href="#practice">← Practice</a>
        {["All topics", ...topics.map((t) => t[0])].map((name, i) => (
          <button
            key={name}
            aria-pressed={i - 1 === topic}
            onClick={() => choose(i - 1)}
          >
            {name}
          </button>
        ))}
      </nav>
      <section>
        <small>INTERVIEW PRACTICE / 01–100</small>
        <h1>Top 100</h1>
        <a className="ag-mobile-progress" href="#hundred/review">
          {solved.length} solved · {review.length} due for review →
        </a>
        <p>Choose a pattern, solve a problem and revisit it from memory.</p>
        <button
          className="secondary"
          onClick={() => {
            location.hash = "hundred/2/round/" + Date.now();
          }}
        >
          Start mixed round · 3 tasks in 45 min
        </button>
        <div className="ag-tools">
          <input
            type="search"
            aria-label="Find a problem"
            placeholder="Search problems"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
          <select
            aria-label="Difficulty"
            value={level}
            onChange={(e) => filter(e.target.value)}
          >
            {["All levels", "Easy", "Medium", "Hard"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Progress"
            value={mode}
            onChange={(e) => show(e.target.value)}
          >
            {[
              "All",
              "New",
              "Attempted",
              "Solved",
              "Mastered",
              "Due",
              "Saved",
              "Notes",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <p role="status">
          {rows.length} matching ·{" "}
          <button
            onClick={() => {
              show("All");
              filter("All levels");
              query("");
              choose(-1);
            }}
          >
            Clear filters
          </button>
        </p>
        {topics.map(([name], i) => {
          const items = rows.filter((x) => x.group === i);
          return items.length ? (
            <details key={name} open>
              <summary>
                {name} · {items.length}
              </summary>
              {items.map((x) => {
                const k = "hb-" + x.id,
                  marked = !!data[k],
                  state = status(data, x.id);
                return (
                  <div className="ag-row" key={x.id}>
                    <button
                      aria-label={"Bookmark " + x.title}
                      aria-pressed={marked}
                      onClick={() => save(k, marked ? "" : "yes")}
                    >
                      <Bookmark
                        size={16}
                        fill={marked ? "currentColor" : "none"}
                      />
                    </button>
                    <a href={"#hundred/" + x.id}>
                      {data["hs-" + x.id] ? (
                        <Check size={16} />
                      ) : (
                        <Circle size={13} />
                      )}
                      <span>
                        {x.id}. {x.title}
                        {state !== "New" && <small> · {state}</small>}
                      </span>
                      <small className={x.level}>{x.level}</small>
                    </a>
                  </div>
                );
              })}
            </details>
          ) : null;
        })}
      </section>
      <aside>
        <small>YOUR PROGRESS</small>
        <h2>{solved.length} / 100</h2>
        <progress aria-label="Solved" max={100} value={solved.length} />
        {["Easy", "Medium", "Hard"].map((l) => (
          <p key={l}>
            {l} · {solved.filter((x) => x.level === l).length} /{" "}
            {list.filter((x) => x.level === l).length}
          </p>
        ))}
        {next && (
          <a className="primary" href={"#hundred/" + next.id}>
            Open #{next.id} →
          </a>
        )}
        <button
          onClick={() => {
            show("Due");
            choose(-1);
            query("");
            filter("All levels");
          }}
        >
          Review due · {review.length}
        </button>
        <p>
          Solve again without opening the solution after two days to earn
          mastery. Review weekly after that.
        </p>
        <small>{streak} day streak · last 28 days</small>
        <div className="ag-days">
          {days.map((x) => (
            <span
              key={x.date}
              data-active={x.active}
              title={x.date}
              aria-label={x.date + (x.active ? " practiced" : " no checks")}
            >
              {x.day}
            </span>
          ))}
        </div>
        <a href="#me">My learning →</a>
        <a href="#cheatsheets">Cheat sheets →</a>
      </aside>
    </div>
  );
}
