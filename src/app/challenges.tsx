"use client";
import { useState } from "react";
import { experiments } from "./studio/registry";
export default function ChallengeList({
  query,
  data,
}: {
  query: string;
  data: Record<string, string>;
}) {
  const [filter, change] = useState("All"),
    [level, difficulty] = useState("All");
  const matches = experiments.filter(
    (x) =>
      (filter === "All" || x.category === filter) &&
      (level === "All" || x.difficulty === level) &&
      (x.name + " " + x.description + " " + x.category)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section>
      <h2>Experiment challenges</h2>
      <p>
        JavaScript · Match the published cases, inspect your own trace and
        compare with the lab.
      </p>
      <div className="wrap">
        <select
          aria-label="Challenge topic"
          value={filter}
          onChange={(e) => change(e.target.value)}
        >
          {["All", ...new Set(experiments.map((x) => x.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Challenge level"
          value={level}
          onChange={(e) => difficulty(e.target.value)}
        >
          {["All", "Intermediate", "Advanced"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <small>{matches.length} challenges</small>
      </div>
      {[...new Set(matches.map((x) => x.category))].map((c) => (
        <details
          key={c}
          className="challengeGroup"
          open={filter !== "All" || !!query}
        >
          <summary>
            {c} · {matches.filter((x) => x.category === c).length}
          </summary>
          <div className="list">
            {matches
              .filter((x) => x.category === c)
              .map((x) => (
                <a key={x.id} href={"#challenge/" + x.id}>
                  <span className="grow">
                    {x.name}
                    <small>{x.description}</small>
                  </span>
                  {data["cleared-" + x.id] ? "Passed ✓" : x.difficulty}
                </a>
              ))}
          </div>
        </details>
      ))}
    </section>
  );
}
