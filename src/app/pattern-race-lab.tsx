"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  COURSE_PRESETS,
  INTERVAL_PRESETS,
  TRAP_PRESETS,
  courseBrute,
  courseKahn,
  intervalsBrute,
  intervalsBroken,
  intervalsOptimal,
  parseIntervalsInput,
  parseTrapInput,
  trapBroken,
  trapBrute,
  trapOptimal,
  type CourseInput,
  type CourseStep,
  type Interval,
  type IntervalStep,
  type RaceStep,
  type TrapStep,
} from "./pattern-race-engine";

type ProblemId = "trap" | "intervals" | "course";
type Variant = "optimal" | "broken";

const PROBLEMS: {
  id: ProblemId;
  title: string;
  source: string;
  pattern: string;
  bruteLabel: string;
  bruteComplex: string;
  optimalLabel: string;
  optimalComplex: string;
  brokenLabel: string;
  blurb: string;
}[] = [
  {
    id: "trap",
    title: "Trapping Rain Water",
    source: "LeetCode 42 · Hard",
    pattern: "Two pointers",
    bruteLabel: "Brute force — rescan both sides per bar",
    bruteComplex: "O(n²) time · O(1) space",
    optimalLabel: "Optimal — two pointers, one pass",
    optimalComplex: "O(n) time · O(1) space",
    brokenLabel: "Broken — inverted pointer rule",
    blurb:
      "For every bar, brute force rescans left and right for the tallest barriers. The optimal sweep instead moves whichever pointer stands on the lower bar — that side's water level is already decided by the taller bar opposite.",
  },
  {
    id: "intervals",
    title: "Merge Intervals",
    source: "LeetCode 56 · Medium",
    pattern: "Intervals (sort + sweep)",
    bruteLabel: "Brute force — merge any overlapping pair, restart",
    bruteComplex: "O(n²) comparisons",
    optimalLabel: "Optimal — sort by start, single sweep",
    optimalComplex: "O(n log n) sort + O(n) sweep",
    brokenLabel: "Broken — sort step deleted",
    blurb:
      "Brute force merges whichever overlapping pair it finds first and rescans from scratch. Once intervals are sorted by start, overlaps can only be neighbours — and anything the active interval doesn't touch is final.",
  },
  {
    id: "course",
    title: "Course Schedule",
    source: "LeetCode 207 · Medium",
    pattern: "Topological sort (Kahn BFS)",
    bruteLabel: "Brute force — DFS every path, no memo",
    bruteComplex: "Re-walks shared subtrees",
    optimalLabel: "Optimal — Kahn's BFS queue",
    optimalComplex: "O(V+E) time",
    brokenLabel: "Broken — indegree never decremented",
    blurb:
      "Brute force DFS-es along prerequisite chains from every course, re-walking shared subtrees and only remembering the current path. Kahn's algorithm instead counts unfinished prerequisites and always takes a course whose count hit zero.",
  },
];

/* ---------------- boards ---------------- */

function TrapBoard({ step }: { step: TrapStep }) {
  const unit = 150 / Math.max(1, ...step.heights);
  return (
    <div>
      <div className="trap-board" role="img" aria-label={step.message}>
        {step.heights.map((h, i) => (
          <div key={i} className="trap-col" title={`index ${i}: height ${h}, water ${step.water[i]}`}>
            <div className="trap-water" style={{ height: step.water[i] * unit }} />
            <div
              className={
                "trap-bar" +
                (step.scan === i ? " scan" : "") +
                (step.focus === i ? " focus" : "")
              }
              style={{ height: Math.max(h * unit, h === 0 ? 2 : 10) }}
            />
            <div className="trap-label">
              {step.scan === null && step.l === i ? <b>L</b> : null}
              {step.scan === null && step.r === i ? <b>R</b> : null}
              <span>{i}</span>
            </div>
          </div>
        ))}
      </div>
      <p className="help">
        total trapped <strong>{step.total}</strong> · ops {step.ops}
        {step.scan === null && (
          <>
            {" "}· leftMax {step.maxL} · rightMax {step.maxR}
          </>
        )}
      </p>
    </div>
  );
}

function IntervalBoard({ step }: { step: IntervalStep }) {
  const max = Math.max(step.maxEnd, 1);
  return (
    <div>
      <div className="interval-board" role="img" aria-label={step.message}>
        {step.working.map((iv, i) => (
          <div className="interval-row" key={i}>
            <span className="interval-tag">[{iv.start},{iv.end}]</span>
            <div className="interval-track">
              <div
                className={
                  "interval-bar" +
                  (step.active === i ? " active" : "") +
                  (step.pair && step.pair.includes(i) ? " pair" : "")
                }
                style={{
                  left: `${(iv.start / max) * 100}%`,
                  width: `${Math.max(((iv.end - iv.start) / max) * 100, 2)}%`,
                }}
              />
            </div>
          </div>
        ))}
        <div className="interval-axis">
          <span>0</span>
          <span>{max}</span>
        </div>
      </div>
      {step.output.length > 0 && (
        <p className="help">
          output: {step.output.map((o) => `[${o.start},${o.end}]`).join(" ")}
        </p>
      )}
    </div>
  );
}

function CourseBoard({ step, uid }: { step: CourseStep; uid: string }) {
  const cx = 170;
  const cy = 108;
  const radius = step.n <= 4 ? 66 : 78;
  const pos = (v: number) => {
    const a = (2 * Math.PI * v) / step.n - Math.PI / 2;
    return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)] as const;
  };
  const fill = (v: number) => {
    if (step.current === v) return "#e8a33d";
    if (step.path.includes(v)) return "#7a5fd0";
    if (step.doneNodes.includes(v)) return "#1f9d7a";
    if (step.queue.includes(v)) return "#4a7dd4";
    return "var(--panel)";
  };
  return (
    <div>
      <svg
        className="course-svg"
        viewBox="0 0 340 216"
        role="img"
        aria-label={step.message}
      >
        <defs>
          <marker
            id={`arrow-${uid}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
          </marker>
        </defs>
        {step.edges.map(([from, to], i) => {
          const [x1, y1] = pos(from);
          const [x2, y2] = pos(to);
          const active = step.activeEdge?.[0] === from && step.activeEdge?.[1] === to;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={active ? "#e8a33d" : "var(--dim)"}
              strokeWidth={active ? 3 : 1.5}
              markerEnd={`url(#arrow-${uid})`}
            />
          );
        })}
        {Array.from({ length: step.n }, (_, v) => {
          const [x, y] = pos(v);
          return (
            <g key={v}>
              <circle cx={x} cy={y} r="17" fill={fill(v)} stroke="var(--line)" strokeWidth="2" />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fill="var(--ink)">
                {v}
              </text>
              <text x={x} y={y + 32} textAnchor="middle" fontSize="9" fill="var(--dim)">
                in {step.indeg[v]}
              </text>
            </g>
          );
        })}
      </svg>
      {step.queue.length > 0 && (
        <p className="help">queue: {step.queue.join(" → ")}</p>
      )}
      {step.path.length > 0 && (
        <p className="help">
          current DFS path: {step.path.join(" → ")}
        </p>
      )}
      {step.doneNodes.length > 0 && (
        <p className="help">taken: {step.doneNodes.join(", ")}</p>
      )}
    </div>
  );
}

/* ---------------- pane ---------------- */

function Pane({
  title,
  subtitle,
  steps,
  tick,
  broken,
  children,
}: {
  title: string;
  subtitle: string;
  steps: RaceStep[];
  tick: number;
  broken?: boolean;
  children: (step: RaceStep) => ReactNode;
}) {
  const step = steps[Math.min(tick, steps.length - 1)];
  const done = tick >= steps.length - 1;
  return (
    <section className={"panel race-pane" + (broken ? " broken" : "")}>
      <div className="wrap race-head">
        <strong>{title}</strong>
        <span className="grow" />
        <small>{subtitle}</small>
      </div>
      {children(step)}
      <div
        className="race-progress"
        aria-label={`${title} progress: step ${Math.min(tick + 1, steps.length)} of ${steps.length}`}
      >
        <div
          style={{
            width: `${steps.length <= 1 ? 100 : (Math.min(tick, steps.length - 1) / (steps.length - 1)) * 100}%`,
          }}
        />
      </div>
      <p aria-live="polite">
        <strong>{step.message}</strong>
      </p>
      <p className="help">
        {done
          ? `finished · ${step.result ?? ""} · ${step.ops} ops · ${steps.length} steps`
          : `step ${tick + 1}/${steps.length} · ${step.ops} ops so far`}
      </p>
    </section>
  );
}

/* ---------------- main lab ---------------- */

export default function PatternRaceLab({ initial }: { initial?: string }) {
  const [problem, setProblem] = useState<ProblemId>(() =>
    PROBLEMS.some((p) => p.id === initial) ? (initial as ProblemId) : "trap",
  );
  const [variant, setVariant] = useState<Variant>("optimal");
  const [predict, setPredict] = useState(false);
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState("");

  const [trapText, setTrapText] = useState(TRAP_PRESETS[0].input);
  const [trapInput, setTrapInput] = useState<number[]>(() =>
    parseTrapInput(TRAP_PRESETS[0].input),
  );
  const [trapPreset, setTrapPreset] = useState(0);
  const [ivText, setIvText] = useState(INTERVAL_PRESETS[0].input);
  const [ivInput, setIvInput] = useState<Interval[]>(() =>
    parseIntervalsInput(INTERVAL_PRESETS[0].input),
  );
  const [ivPreset, setIvPreset] = useState(0);
  const [coursePreset, setCoursePreset] = useState(0);
  const [courseInput, setCourseInput] = useState<CourseInput>(
    COURSE_PRESETS[0].input,
  );

  const meta = PROBLEMS.find((p) => p.id === problem)!;

  const runs = useMemo(() => {
    if (problem === "trap")
      return {
        leftSteps: trapBrute(trapInput) as RaceStep[],
        rightSteps: (variant === "broken" ? trapBroken(trapInput) : trapOptimal(trapInput)) as RaceStep[],
        expectedSteps: trapOptimal(trapInput) as RaceStep[],
      };
    if (problem === "intervals")
      return {
        leftSteps: intervalsBrute(ivInput) as RaceStep[],
        rightSteps: (variant === "broken" ? intervalsBroken(ivInput) : intervalsOptimal(ivInput)) as RaceStep[],
        expectedSteps: intervalsOptimal(ivInput) as RaceStep[],
      };
    return {
      leftSteps: courseBrute(courseInput) as RaceStep[],
      rightSteps: courseKahn(courseInput, variant === "broken") as RaceStep[],
      expectedSteps: courseKahn(courseInput) as RaceStep[],
    };
  }, [problem, trapInput, ivInput, courseInput, variant]);

  const maxTick = Math.max(runs.leftSteps.length, runs.rightSteps.length) - 1;
  const clampedTick = Math.min(tick, maxTick);

  const quizKey = (side: "left" | "right", idx: number) =>
    `${problem}:${side}:${variant}:${idx}`;
  const leftStep = runs.leftSteps[Math.min(clampedTick, runs.leftSteps.length - 1)];
  const rightStep = runs.rightSteps[Math.min(clampedTick, runs.rightSteps.length - 1)];
  const pendingSide: "left" | "right" | null =
    predict && leftStep.quiz && answers[quizKey("left", clampedTick)] === undefined
      ? "left"
      : predict &&
          rightStep.quiz &&
          answers[quizKey("right", clampedTick)] === undefined
        ? "right"
        : null;
  const pendingQuiz =
    pendingSide === "left" ? leftStep.quiz! : pendingSide === "right" ? rightStep.quiz! : null;
  const pendingKey = pendingSide ? quizKey(pendingSide, clampedTick) : null;

  const quizStats = useMemo(() => {
    let asked = 0;
    let right = 0;
    const scan = (side: "left" | "right", steps: RaceStep[]) =>
      steps.forEach((s, i) => {
        if (!s.quiz) return;
        const a = answers[quizKey(side, i)];
        if (a !== undefined) {
          asked++;
          if (a === s.quiz.answer) right++;
        }
      });
    scan("left", runs.leftSteps);
    scan("right", runs.rightSteps);
    return { asked, right };
    // quizKey is deterministic from problem/variant/tick
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runs, answers, problem, variant]);

  // Predict mode gates playback derivatively: while a quiz is pending the
  // race is paused without an effect-driven state update.
  const effectivePlaying = playing && !pendingQuiz;

  useEffect(() => {
    if (!effectivePlaying) return;
    if (clampedTick >= maxTick) return;
    const timer = setTimeout(() => {
      setTick(clampedTick + 1);
      if (clampedTick + 1 >= maxTick) setPlaying(false);
    }, 650 / speed);
    return () => clearTimeout(timer);
  }, [effectivePlaying, clampedTick, maxTick, speed]);

  function seek(n: number) {
    setPlaying(false);
    setTick(Math.max(0, Math.min(maxTick, n)));
  }
  function switchProblem(id: ProblemId) {
    setProblem(id);
    setTick(0);
    setPlaying(false);
    setError("");
  }
  function applyTrap(e: React.FormEvent) {
    e.preventDefault();
    try {
      const values = parseTrapInput(trapText);
      setTrapInput(values);
      setTick(0);
      setPlaying(false);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check the heights.");
    }
  }
  function applyIntervals(e: React.FormEvent) {
    e.preventDefault();
    try {
      const values = parseIntervalsInput(ivText);
      setIvInput(values);
      setTick(0);
      setPlaying(false);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check the intervals.");
    }
  }

  const bothDone = clampedTick >= maxTick;
  const expected = runs.expectedSteps.at(-1)?.result;
  const rightFinal = runs.rightSteps.at(-1);
  const brokenMismatch =
    variant === "broken" && bothDone && rightFinal?.result !== expected;
  const statsLine = bothDone
    ? variant === "broken"
      ? `Break & Fix verdict: broken answer “${rightFinal?.result}” ≠ expected “${expected}”. Flip Break back to Optimal and re-race.`
      : `Race result: optimal took ${rightFinal?.ops} ops / ${runs.rightSteps.length} steps vs brute force ${runs.leftSteps.at(-1)?.ops} ops / ${runs.leftSteps.length} steps — same answer, ${
          runs.leftSteps.length > 1
            ? `${(runs.leftSteps.at(-1)!.ops / Math.max(1, rightFinal!.ops)).toFixed(1)}× fewer operations`
            : "fewer operations"
        }.`
    : null;

  const renderBoard = (step: RaceStep, side: "left" | "right"): ReactNode => {
    if (problem === "trap") return <TrapBoard step={step as TrapStep} />;
    if (problem === "intervals") return <IntervalBoard step={step as IntervalStep} />;
    return <CourseBoard step={step as CourseStep} uid={`${problem}-${side}`} />;
  };

  return (
    <div className="workspace">
      <div className="crumb">
        <a href="#patterns">Pattern library</a> / Pattern Arena
      </div>
      <div className="graph-intro">
        <div>
          <small>PATTERN ARENA · BRUTE VS OPTIMAL · PREDICT · BREAK &amp; FIX</small>
          <h1>{meta.title}</h1>
          <p>
            {meta.source} — the {meta.pattern.toLowerCase()} pattern, raced on one
            input. {meta.blurb}
          </p>
        </div>
        <a className="secondary" href={`#patterns/${problem === "trap" ? "two-pointers" : problem === "intervals" ? "intervals" : "bfs"}`}>
          Pattern notes →
        </a>
      </div>

      <div className="panel dp-input wrap">
        <div role="tablist" aria-label="Problems">
          {PROBLEMS.map((p) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={problem === p.id}
              className={"secondary" + (problem === p.id ? " hot" : "")}
              onClick={() => switchProblem(p.id)}
            >
              {p.title}
            </button>
          ))}
        </div>
        <label>
          <input
            type="checkbox"
            checked={predict}
            onChange={(e) => setPredict(e.target.checked)}
          />{" "}
          Predict the next step
        </label>
        <label>
          <input
            type="checkbox"
            checked={variant === "broken"}
            onChange={(e) => {
              setVariant(e.target.checked ? "broken" : "optimal");
              setTick(0);
              setPlaying(false);
            }}
          />{" "}
          Break the optimal solution
        </label>
        {predict && quizStats.asked > 0 && (
          <span className="help">
            predictions: {quizStats.right}/{quizStats.asked} correct
          </span>
        )}
      </div>

      {problem === "trap" && (
        <form className="panel dp-input wrap" onSubmit={applyTrap}>
          <label>
            Preset{" "}
            <select
              aria-label="Trapping rain water preset"
              value={trapPreset}
              onChange={(e) => {
                const i = Number(e.target.value);
                setTrapPreset(i);
                setTrapText(TRAP_PRESETS[i].input);
                setTrapInput(parseTrapInput(TRAP_PRESETS[i].input));
                setTick(0);
                setPlaying(false);
                setError("");
              }}
            >
              {TRAP_PRESETS.map((p, i) => (
                <option key={p.name} value={i}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Heights{" "}
            <input
              aria-label="Bar heights, comma separated"
              value={trapText}
              onChange={(e) => setTrapText(e.target.value)}
            />
          </label>
          <button className="primary">Apply input</button>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
        </form>
      )}
      {problem === "intervals" && (
        <form className="panel dp-input wrap" onSubmit={applyIntervals}>
          <label>
            Preset{" "}
            <select
              aria-label="Merge intervals preset"
              value={ivPreset}
              onChange={(e) => {
                const i = Number(e.target.value);
                setIvPreset(i);
                setIvText(INTERVAL_PRESETS[i].input);
                setIvInput(parseIntervalsInput(INTERVAL_PRESETS[i].input));
                setTick(0);
                setPlaying(false);
                setError("");
              }}
            >
              {INTERVAL_PRESETS.map((p, i) => (
                <option key={p.name} value={i}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Intervals{" "}
            <input
              aria-label="Intervals like 1-3, 2-6"
              value={ivText}
              onChange={(e) => setIvText(e.target.value)}
            />
          </label>
          <button className="primary">Apply input</button>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <span className="help">Try the shuffled preset with “Break” on.</span>
        </form>
      )}
      {problem === "course" && (
        <div className="panel dp-input wrap">
          <label>
            Preset{" "}
            <select
              aria-label="Course schedule preset"
              value={coursePreset}
              onChange={(e) => {
                const i = Number(e.target.value);
                setCoursePreset(i);
                setCourseInput(COURSE_PRESETS[i].input);
                setTick(0);
                setPlaying(false);
              }}
            >
              {COURSE_PRESETS.map((p, i) => (
                <option key={p.name} value={i}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <span className="help">Arrows point prerequisite → course.</span>
        </div>
      )}

      <div className="race-grid">
        <Pane
          title={meta.bruteLabel}
          subtitle={meta.bruteComplex}
          steps={runs.leftSteps}
          tick={clampedTick}
        >
          {(s) => renderBoard(s, "left")}
        </Pane>
        <Pane
          title={variant === "broken" ? meta.brokenLabel : meta.optimalLabel}
          subtitle={variant === "broken" ? "spot the bug · then un-break it" : meta.optimalComplex}
          steps={runs.rightSteps}
          tick={clampedTick}
          broken={variant === "broken"}
        >
          {(s) => renderBoard(s, "right")}
        </Pane>
      </div>

      {predict && pendingQuiz && pendingKey && (
        <section className="panel quiz-card" aria-live="polite">
          <small>
            PREDICT THE NEXT STEP · {pendingSide === "left" ? "brute-force" : variant === "broken" ? "broken" : "optimal"} pane
          </small>
          <h3>{pendingQuiz.question}</h3>
          <div className="wrap">
            {pendingQuiz.choices.map((c, i) => (
              <button
                key={i}
                className={"secondary choice" + (answers[pendingKey] === i ? " chosen" : "")}
                onClick={() =>
                  setAnswers({ ...answers, [pendingKey]: i })
                }
              >
                {c}
              </button>
            ))}
          </div>
          {answers[pendingKey] !== undefined && (
            <p role="status">
              <strong>
                {answers[pendingKey] === pendingQuiz.answer
                  ? "Correct. "
                  : "Not quite — the highlighted reasoning is the tell. "}
              </strong>
              {pendingQuiz.why} Press Play or Step to continue.
            </p>
          )}
        </section>
      )}

      {statsLine && (
        <p className={"race-verdict panel" + (brokenMismatch ? " mismatch" : "")} role="status">
          {statsLine}
        </p>
      )}

      <div className="panel dp-controls">
        <div className="wrap">
          <button className="secondary" onClick={() => seek(0)}>
            Restart
          </button>
          <button
            className="secondary"
            disabled={!clampedTick || !!pendingQuiz}
            onClick={() => seek(clampedTick - 1)}
          >
            ← Step
          </button>
          <button
            className="primary"
            disabled={!!pendingQuiz}
            onClick={() => {
              if (clampedTick >= maxTick) setTick(0);
              setPlaying(!playing);
            }}
            title={pendingQuiz ? "Answer the prediction first" : undefined}
          >
            <span className="flex items-center gap-2">
              <SvgPathMorphing bare size={15} strokeWidth={2.4} playing={effectivePlaying} />
              {effectivePlaying ? "Pause" : "Race"}
            </span>
          </button>
          <button
            className="secondary"
            disabled={clampedTick >= maxTick || !!pendingQuiz}
            onClick={() => seek(clampedTick + 1)}
          >
            Step →
          </button>
          <button className="secondary" onClick={() => seek(maxTick)}>
            End
          </button>
          <label>
            Speed{" "}
            <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
              {[1, 2, 4, 8].map((v) => (
                <option key={v} value={v}>
                  {v}×
                </option>
              ))}
            </select>
          </label>
          <span>
            Tick {clampedTick} / {maxTick}
          </span>
        </div>
        <input
          aria-label="Race timeline"
          type="range"
          min={0}
          max={maxTick}
          value={clampedTick}
          onChange={(e) => seek(Number(e.target.value))}
        />
      </div>

      <article className="graph-explain">
        <h2>How to run this</h2>
        <p>
          <strong>Race</strong> plays brute force and optimal side by side on the
          identical input — same answer, wildly different operation counts in the
          pane headers. <strong>Predict the next step</strong> pauses the race at
          every real decision (a pointer move, a merge choice, a dequeue) and
          makes you commit before the explanation lands.{" "}
          <strong>Break the optimal solution</strong> swaps in the classic buggy
          variant — inverted pointer rule, deleted sort, missing indegree
          decrement — so you can watch the wrong answer emerge, then un-break it
          and re-race. The verdict line at the finish compares broken vs expected
          answers explicitly.
        </p>
        <p>
          This pairs with the pattern library notes for{" "}
          <a
            href={`#patterns/${problem === "trap" ? "two-pointers" : problem === "intervals" ? "intervals" : "bfs"}`}
          >
            {meta.pattern}
          </a>
          . Coming next on this roadmap: recursion/DP-tree highlighting for
          overlapping subproblems, and bring-your-own-code tracing.
        </p>
      </article>
    </div>
  );
}
