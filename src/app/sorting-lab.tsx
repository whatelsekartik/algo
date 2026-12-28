"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { trace } from "./engine";
import { initial, type Link } from "./studio/events";
import { Network } from "./studio/network";
import { Chart } from "./lab";
import { sortingEvents, sortingStates, type SortKind } from "./sorting-engine";
const info: Record<
  SortKind,
  { name: string; explanation: string; complexity: string; caution: string }
> = {
  radix: {
    name: "Radix sort",
    explanation:
      "Offset signed keys and distribute from units to the most significant decimal digit. Gather each bucket in arrival order so earlier digits remain ordered within ties.",
    complexity: "O(d(n + 10)) time for d digits and O(n + 10) space.",
    caution:
      "An unstable pass destroys the ordering established by earlier digits.",
  },
  bucket: {
    name: "Bucket sort",
    explanation:
      "Divide the numeric interval into ten bins. Insertion sort each bin, then concatenate them from smallest interval to largest.",
    complexity: "O(n + 10 + Σ bᵢ²) time for bin sizes bᵢ and O(n + 10) space.",
    caution:
      "Skewed input can put every key in one bin. Counters exclude temporary bin exchanges.",
  },
  merge: {
    name: "Merge sort",
    explanation:
      "Divide the range into halves, sort each half, and merge the two ordered runs. This implementation copies each active range before writing it back.",
    complexity:
      "O(n log n) time and O(n) peak auxiliary array space. Taking the left item on equality preserves the relative order of equal items.",
    caution:
      "The main array can temporarily contain duplicate values while a merge is being written; the temporary copy preserves the remaining values.",
  },
  quick: {
    name: "Quick sort",
    explanation:
      "Choose the last item as pivot, partition values no larger than the pivot to its left, then recursively sort the two sides. This is the Lomuto partition scheme.",
    complexity:
      "O(n log n) average time under suitable input/pivot assumptions, but O(n²) worst-case time. Recursive stack use is O(n) in the worst case for this implementation.",
    caution:
      "A last-element pivot performs poorly on already ordered inputs; this partition is not stable and equal values can create unbalanced partitions.",
  },
  heap: {
    name: "Heap sort",
    explanation:
      "Build a max heap, exchange its maximum with the end of the active range, and restore the heap property. The settled suffix grows from right to left.",
    complexity:
      "O(n log n) worst-case time and O(1) auxiliary array space for this iterative sift-down implementation.",
    caution:
      "Only the active prefix belongs to the heap. Heap sort is not stable.",
  },
  shell: {
    name: "Shell sort",
    explanation:
      "Run insertion sort on subsequences spaced a fixed gap apart, then shrink the gap (here n/2, n/4, …, 1) until a final gapped pass with gap 1 — which is ordinary insertion sort on a nearly sorted array.",
    complexity:
      "Depends on the gap sequence; this halving sequence is O(n²) worst-case but far better in practice. Shell sort is in-place and not stable.",
    caution:
      "Shell sort never compares across gaps in one pass, so the early passes are cheap even when large gaps are used. Do not expect O(n log n) guarantees.",
  },
  counting: {
    name: "Counting sort",
    explanation:
      "Count how many times each value occurs, then rewrite the array by emitting the values in increasing order with their multiplicities. Never compares two elements.",
    complexity:
      "O(n + k) time where k is the value range; O(k) auxiliary space for the count table. This frequency rewrite stores no satellite data.",
    caution:
      "Only works for bounded integer keys (here nonnegative values ≤ 99). It performs no comparisons, so comparison-based lower bounds do not apply.",
  },
};
function Playback({ kind, input }: { kind: SortKind; input: number[] }) {
  const run = useMemo(() => {
    try {
      const events = sortingEvents(kind, input);
      return { states: sortingStates(input, events), events, error: "" };
    } catch (err) {
      return {
        states: null,
        events: null,
        error:
          err instanceof Error ? err.message : "Could not trace this input.",
      };
    }
  }, [kind, input]);
  const [pos, setPos] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(1);
  useEffect(() => {
    if (!run.events) return;
    const last = run.events.length;
    if (!playing || pos >= last) return;
    const timer = setTimeout(() => {
      setPos(pos + 1);
      if (pos + 1 === last) setPlaying(false);
    }, 650 / speed);
    return () => clearTimeout(timer);
  }, [playing, pos, run.events, speed]);
  if (!run.states || !run.events)
    return (
      <section className="panel sorting-panel">
        <p role="alert" className="error">
          {run.error}
        </p>
      </section>
    );
  const { states, events } = run;
  const state = states[Math.min(pos, states.length - 1)],
    last = events.length;
  function seek(n: number) {
    setPlaying(false);
    setPos(Math.max(0, Math.min(last, n)));
  }
  return (
    <section className="panel sorting-panel">
      <div className="plot">
        <Chart
          bars
          f={{
            a: state.values,
            active: state.active,
            fixed: state.fixed,
            message: state.message,
            line: 0,
            checks: state.comparisons,
            swaps: state.swaps,
            vars: "",
          }}
        />
      </div>
      {kind === "heap" && (
        <div className="scene">
          <Network
            layout="tree"
            s={{
              ...initial,
              nodes: state.values.slice(0, input.length - state.fixed.length),
              edges: state.values
                .slice(1, input.length - state.fixed.length)
                .map((_, i): Link => [i >> 1, i + 1]),
              current: state.active,
            }}
          />
        </div>
      )}
      {state.aux.length > 0 && (
        <div className="sort-aux">
          <small>
            {kind === "merge"
              ? "TEMPORARY COPY · COMPARISONS HIGHLIGHTED HERE"
              : kind === "counting"
                ? "VALUE COUNTS · counts[value]"
                : "BUCKET WORKSPACE"}
          </small>
          <div className="wrap">
            {state.aux.map((v, i) => (
              <span
                key={i}
                className={state.auxActive.includes(i) ? "active" : ""}
              >
                {kind === "counting" ? `${i}:${v}` : v}
              </span>
            ))}
          </div>
        </div>
      )}
      <div className="tree-state">
        <strong aria-live="polite">{state.message}</strong>
        <p className="help">
          {state.comparisons} value comparisons · {state.swaps} exchanges ·{" "}
          {state.writes} writes to the main array
        </p>
        <p className="help">
          A swap counts as two main-array writes. Temporary-buffer copies and
          index checks are not included. These are not CPU timings.
        </p>
      </div>
      <div className="dp-controls">
        <div className="wrap">
          <button className="secondary" onClick={() => seek(0)}>
            Restart
          </button>
          <button
            className="secondary"
            disabled={!pos}
            onClick={() => seek(pos - 1)}
          >
            ← Step
          </button>
          <button
            className="primary"
            onClick={() => {
              if (pos === last) setPos(0);
              setPlaying(!playing);
            }}
          >
            <span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span>
          </button>
          <button
            className="secondary"
            disabled={pos === last}
            onClick={() => seek(pos + 1)}
          >
            Step →
          </button>
          <button className="secondary" onClick={() => seek(last)}>
            End
          </button>
          <label>
            Speed{" "}
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              {[0.5, 1, 2, 4].map((v) => (
                <option key={v} value={v}>
                  {v}×
                </option>
              ))}
            </select>
          </label>
          <span>
            Event {pos} / {last}
          </span>
        </div>
        <input
          aria-label="Sorting timeline"
          type="range"
          min={0}
          max={last}
          value={pos}
          onChange={(e) => seek(Number(e.target.value))}
        />
        <details>
          <summary>Execution history</summary>
          <ol className="sort-history">
            {events.map((event, i) => (
              <li key={i}>
                <button onClick={() => seek(i + 1)}>
                  {i + 1}.{" "}
                  {event.type === "complete"
                    ? "Sorting complete."
                    : event.message}
                </button>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </section>
  );
}
export default function SortingLab({ start }: { start?: string }) {
  const [kind, setKind] = useState<SortKind>(
      start && Object.hasOwn(info, start) ? (start as SortKind) : "merge",
    ),
    [raw, setRaw] = useState("8, 3, 7, 1, 6, 2"),
    [input, setInput] = useState([8, 3, 7, 1, 6, 2]),
    [error, setError] = useState("");
  function apply(e: React.FormEvent) {
    e.preventDefault();
    const values = raw.trim()
      ? raw
          .trim()
          .split(/[,\s]+/)
          .map(Number)
      : [];
    if (
      values.length > 12 ||
      values.some((n) => !Number.isInteger(n) || n < -99 || n > 99)
    ) {
      setError("Use up to 12 integers from −99 to 99.");
      return;
    }
    if (kind === "counting" && values.some((n) => n < 0)) {
      setError(
        "Counting sort needs nonnegative integers. Switch to Shell, Merge, Quick or Heap for negative values.",
      );
      return;
    }
    setInput(values);
    setError("");
  }
  function randomize() {
    const values = Array.from(
      { length: 6 },
      () => Math.floor(Math.random() * 40) - (kind === "counting" ? 0 : 10),
    );
    setRaw(values.join(", "));
    setInput(values);
    setError("");
  }
  return (
    <div className="workspace sorting-page">
      <div className="crumb">
        <a href="#lab/bubble">Visual Lab</a> / Sorting
      </div>
      <div className="graph-intro">
        <div>
          <small>VISUAL LAB / SORTING</small>
          <h1>{info[kind].name}</h1>
          <p>
            Trace comparisons and array mutations through actual reference
            execution. Change the input and compare strategies.
          </p>
        </div>
        <a className="secondary" href="#lab/bubble">
          Bubble &amp; selection →
        </a>
      </div>
      <div
        className="wrap graph-mode"
        role="group"
        aria-label="Sorting algorithm"
      >
        {(
          [
            "merge",
            "quick",
            "heap",
            "shell",
            "counting",
            "radix",
            "bucket",
          ] as SortKind[]
        ).map((k) => (
          <button
            key={k}
            className={kind === k ? "primary" : "secondary"}
            aria-pressed={kind === k}
            onClick={() => setKind(k)}
          >
            {info[k].name}
          </button>
        ))}
      </div>
      <form className="panel dp-input wrap" onSubmit={apply}>
        <label>
          Input integers
          <input value={raw} onChange={(e) => setRaw(e.target.value)} />
        </label>
        <button className="primary">Apply input</button>
        <button type="button" className="secondary" onClick={randomize}>
          Random example
        </button>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </form>
      <Comparison input={input} />
      <Playback key={JSON.stringify([kind, input])} kind={kind} input={input} />
      <article className="graph-explain">
        <h2>How it works</h2>
        <p>{info[kind].explanation}</p>
        <h3>Cost</h3>
        <p>{info[kind].complexity}</p>
        <h3>Watch out for</h3>
        <p>{info[kind].caution}</p>
        <p className="help">
          This is a reference algorithm trace. It does not execute modified
          source code.
        </p>
      </article>
    </div>
  );
}
function Comparison({ input }: { input: number[] }) {
  const rows = useMemo(
    () =>
      ["bubble", "selection", "insertion", ...Object.keys(info)].map((k) => {
        if (k === "counting" && input.some((v) => v < 0))
          return [k, "Requires nonnegative keys"];
        if (!Object.hasOwn(info, k)) {
          const steps = trace(k, input, 0),
            last = steps.at(-1)!;
          return [
            k,
            last.checks,
            last.swaps,
            last.swaps * 2,
            "O(1)",
            steps.length,
          ];
        }
        const events = sortingEvents(k as SortKind, input),
          last = sortingStates(input, events).at(-1)!;
        return [
          k,
          last.comparisons,
          last.swaps,
          last.writes,
          k === "counting"
            ? "O(k)"
            : k === "shell" || k === "heap"
              ? "O(1)"
              : "O(n)",
          events.length,
        ];
      }),
    [input],
  );
  return (
    <details className="panel inset">
      <summary>Compare all ten sorts on this input</summary>
      <div className="matrix">
        <table>
          <thead>
            <tr>
              {[
                "Sort",
                "Comparisons",
                "Swaps",
                "Writes",
                "Auxiliary",
                "Events",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                {row.map((x, i) => (
                  <td key={i}>{x}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="help">
        Key comparisons, main-array swaps and writes, worst-case space and
        recorded events. A swap writes twice. Events vary by engine. Buffer
        writes, range scans and trace storage are excluded. These counts do not
        measure CPU time.
      </p>
    </details>
  );
}
