/**
 * Engines for the Pattern Arena: each problem runs three ways on the SAME
 * input — brute force, optimal, and a deliberately broken "optimal" (the
 * classic student bug) — emitting step traces with operation counters and
 * optional "predict the next step" quizzes at decision points.
 */
export type Quiz = {
  question: string;
  choices: string[];
  answer: number;
  why: string;
};

export type RaceStep = {
  message: string;
  ops: number;
  done: boolean;
  result?: string;
  quiz?: Quiz;
};

const pick = (correct: string, wrong: string[], slot: number): Quiz["choices"] & { answer: number } => {
  const choices = [...wrong];
  choices.splice(slot % (wrong.length + 1), 0, correct);
  return Object.assign(choices, { answer: choices.indexOf(correct) }) as Quiz["choices"] & {
    answer: number;
  };
};

/* ------------------------------------------------------------------ */
/* Trapping Rain Water (Two Pointers)                                  */
/* ------------------------------------------------------------------ */

export type TrapStep = RaceStep & {
  kind: "trap";
  heights: number[];
  l: number;
  r: number;
  maxL: number;
  maxR: number;
  water: number[];
  total: number;
  focus: number | null;
  scan: number | null;
};

export function parseTrapInput(text: string): number[] {
  const values = text
    .split(/[,\s]+/)
    .filter(Boolean)
    .map(Number);
  if (values.length < 3 || values.length > 14)
    throw new Error("Use 3 to 14 bars.");
  for (const v of values)
    if (!Number.isInteger(v) || v < 0 || v > 9)
      throw new Error("Bar heights must be integers from 0 to 9.");
  return values;
}

export const TRAP_PRESETS = [
  { name: "Classic · [0,1,0,2,1,0,1,3,2,1,2,1]", input: "0,1,0,2,1,0,1,3,2,1,2,1" },
  { name: "Simple basin · [3,0,1,0,2]", input: "3,0,1,0,2" },
  { name: "No trap · [1,2,3,4]", input: "1,2,3,4" },
  { name: "Duplicates flat · [4,4,0,4,4]", input: "4,4,0,4,4" },
  { name: "Sorted rise · [1,2,3,4,5]", input: "1,2,3,4,5" },
  { name: "Reverse slope · [9,7,5,3,1]", input: "9,7,5,3,1" },
];

export function trapOptimal(heights: number[]): TrapStep[] {
  const n = heights.length;
  const steps: TrapStep[] = [];
  let l = 0,
    r = n - 1,
    maxL = 0,
    maxR = 0,
    total = 0,
    ops = 0;
  const water = new Array(n).fill(0);
  const push = (message: string, focus: number | null = null, quiz?: Quiz) =>
    steps.push({
      kind: "trap",
      heights,
      l,
      r,
      maxL,
      maxR,
      water: [...water],
      total,
      focus,
      scan: null,
      ops,
      done: false,
      message,
      quiz,
    });
  push(
    `Two pointers start at both ends (l=0, r=${n - 1}). The lower bar decides: water over the lower side is capped by the taller bar opposite it.`,
  );
  while (l < r) {
    ops++;
    const leftFirst = heights[l] <= heights[r];
    if (leftFirst) {
      maxL = Math.max(maxL, heights[l]);
      const add = Math.max(0, maxL - heights[l]);
      water[l] = add;
      total += add;
      const at = l;
      const q: Quiz = {
        question: `h[l]=${heights[l]} vs h[r]=${heights[r]} — which pointer moves, and how much water is trapped at index ${at}?`,
        choices: [],
        answer: 0,
        why: `h[l] ≤ h[r], so the left side is limiting: leftMax=${maxL} caps index ${at}; it traps ${add}. Move l right.`,
      };
      const built = pick(
        `Move left — index ${at} traps ${add} (leftMax ${maxL})`,
        [
          `Move right — the right side is limiting`,
          `Index ${at} traps ${Math.max(0, maxR - heights[at])} from the right max`,
          `Stop — pointers should meet now`,
        ],
        ops,
      );
      q.choices = [...built];
      q.answer = built.answer;
      l++;
      push(
        `h[${at}]=${heights[at]} ≤ h[${r}]=${heights[r]}: leftMax becomes ${maxL}, index ${at} traps ${add}. Move l → ${l}.`,
        at,
        q,
      );
    } else {
      maxR = Math.max(maxR, heights[r]);
      const add = Math.max(0, maxR - heights[r]);
      water[r] = add;
      total += add;
      const at = r;
      const q: Quiz = {
        question: `h[l]=${heights[l]} vs h[r]=${heights[r]} — which pointer moves, and how much water is trapped at index ${at}?`,
        choices: [],
        answer: 0,
        why: `h[r] < h[l], so the right side is limiting: rightMax=${maxR} caps index ${at}; it traps ${add}. Move r left.`,
      };
      const built = pick(
        `Move right — index ${at} traps ${add} (rightMax ${maxR})`,
        [
          `Move left — the left side is limiting`,
          `Index ${at} traps ${Math.max(0, maxL - heights[at])} from the left max`,
          `Stop — pointers should meet now`,
        ],
        ops,
      );
      q.choices = [...built];
      q.answer = built.answer;
      r--;
      push(
        `h[${at}]=${heights[at]} < h[${l}]=${heights[l]}: rightMax becomes ${maxR}, index ${at} traps ${add}. Move r → ${r}.`,
        at,
        q,
      );
    }
  }
  steps.push({
    kind: "trap",
    heights,
    l,
    r,
    maxL,
    maxR,
    water: [...water],
    total,
    focus: null,
    scan: null,
    ops,
    done: true,
    result: `Total trapped: ${total}`,
    message: `Pointers met after ${ops} inspections. Total trapped water = ${total} — every bar was inspected once.`,
  });
  return steps;
}

export function trapBrute(heights: number[]): TrapStep[] {
  const n = heights.length;
  const steps: TrapStep[] = [];
  const water = new Array(n).fill(0);
  let total = 0,
    ops = 0;
  const push = (
    message: string,
    focus: number | null,
    scan: number | null,
    quiz?: Quiz,
  ) =>
    steps.push({
      kind: "trap",
      heights,
      l: focus ?? 0,
      r: focus ?? n - 1,
      maxL: 0,
      maxR: 0,
      water: [...water],
      total,
      focus,
      scan,
      ops,
      done: false,
      message,
      quiz,
    });
  push("Brute force: for EVERY index, rescan left and right for the tallest barriers. Watch the scan highlight re-walk the array.", null, null);
  for (let i = 0; i < n; i++) {
    let leftMax = 0;
    for (let j = i - 1; j >= 0; j--) {
      ops++;
      leftMax = Math.max(leftMax, heights[j]);
      push(`Index ${i}: looking left, h[${j}]=${heights[j]} — left barrier so far ${leftMax}.`, i, j);
    }
    let rightMax = 0;
    for (let j = i + 1; j < n; j++) {
      ops++;
      rightMax = Math.max(rightMax, heights[j]);
      push(`Index ${i}: looking right, h[${j}]=${heights[j]} — right barrier so far ${rightMax}.`, i, j);
    }
    const level = Math.min(leftMax, rightMax);
    const add = Math.max(0, level - heights[i]);
    water[i] = add;
    total += add;
    const wrongCandidates = [
      { v: Math.max(0, leftMax - heights[i]), t: `Traps ${Math.max(0, leftMax - heights[i])} (left barrier only)` },
      { v: Math.max(0, rightMax - heights[i]), t: `Traps ${Math.max(0, rightMax - heights[i])} (right barrier only)` },
      { v: add + 1, t: `Traps ${add + 1}` },
      { v: level, t: `Traps ${level} (the full level, forgetting to subtract h)` },
      { v: heights[i], t: `Traps ${heights[i]} (the bar's own height)` },
      { v: add + 2, t: `Traps ${add + 2}` },
    ].filter((c) => c.v !== add);
    const wrongs: string[] = [];
    const seenVals = new Set<number>();
    for (const c of wrongCandidates) {
      if (seenVals.has(c.v)) continue;
      seenVals.add(c.v);
      wrongs.push(c.t);
      if (wrongs.length >= 3) break;
    }
    const built = pick(`Traps ${add} (level ${level} − h=${heights[i]})`, wrongs.slice(0, 3), i);
    push(
      `Index ${i}: level = min(${leftMax}, ${rightMax}) = ${level}; traps ${add}. Running total ${total}.`,
      i,
      null,
      {
        question: `At index ${i} (h=${heights[i]}), left barrier ${leftMax}, right barrier ${rightMax} — how much water?`,
        choices: [...built],
        answer: built.answer,
        why: `Water level is capped by the SHORTER barrier: min(${leftMax}, ${rightMax}) = ${level}, minus h=${heights[i]} gives ${add}.`,
      },
    );
  }
  steps.push({
    kind: "trap",
    heights,
    l: 0,
    r: n - 1,
    maxL: 0,
    maxR: 0,
    water: [...water],
    total,
    focus: null,
    scan: null,
    ops,
    done: true,
    result: `Total trapped: ${total}`,
    message: `Brute force took ${ops} inspections (two full rescans per index) for the same answer: ${total}.`,
  });
  return steps;
}

/** The classic bug: move the TALLER side inward (inverted comparison). */
export function trapBroken(heights: number[]): TrapStep[] {
  const n = heights.length;
  const steps: TrapStep[] = [];
  let l = 0,
    r = n - 1,
    maxL = 0,
    maxR = 0,
    total = 0,
    ops = 0;
  const water = new Array(n).fill(0);
  const push = (message: string, focus: number | null = null) =>
    steps.push({
      kind: "trap",
      heights,
      l,
      r,
      maxL,
      maxR,
      water: [...water],
      total,
      focus,
      scan: null,
      ops,
      done: false,
      message,
    });
  push("BROKEN: the comparison is inverted — it moves the TALLER side inward and prices water from the wrong barrier. Spot the wrong totals as they appear.");
  while (l < r) {
    ops++;
    if (heights[l] < heights[r]) {
      // bug: should move l, moves r instead
      maxR = Math.max(maxR, heights[r]);
      const add = Math.max(0, maxR - heights[r]);
      water[r] = add;
      total += add;
      const at = r;
      r--;
      push(`Bug move: h[${at}] is taller-side… wait, h[${l}]<h[${at}] so the code moves r (wrong!) and charges index ${at} ${add} using rightMax=${maxR}.`, at);
    } else {
      maxL = Math.max(maxL, heights[l]);
      const add = Math.max(0, maxL - heights[l]);
      water[l] = add;
      total += add;
      const at = l;
      l++;
      push(`Bug move: moves l and charges index ${at} ${add} using leftMax=${maxL} — but the right barrier was never confirmed taller.`, at);
    }
  }
  steps.push({
    kind: "trap",
    heights,
    l,
    r,
    maxL,
    maxR,
    water: [...water],
    total,
    focus: null,
    scan: null,
    ops,
    done: true,
    result: `Broken total: ${total}`,
    message: `The broken run ends at ${total}. Compare with the optimal run — inverted pointer logic silently misprices the middle bars. Switch back to Optimal and race again.`,
  });
  return steps;
}

/* ------------------------------------------------------------------ */
/* Merge Intervals                                                     */
/* ------------------------------------------------------------------ */

export type Interval = { start: number; end: number };
export type IntervalStep = RaceStep & {
  kind: "intervals";
  working: Interval[];
  active: number | null;
  pair: [number, number] | null;
  output: Interval[];
  maxEnd: number;
};

export function parseIntervalsInput(text: string): Interval[] {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2 || parts.length > 7)
    throw new Error("Use 2 to 7 intervals like 8-10, 1-3, 2-6.");
  return parts.map((p) => {
    const m = p.match(/^(\d+)\s*[-–]\s*(\d+)$/);
    if (!m) throw new Error(`“${p}” is not an interval like 1-3.`);
    const start = Number(m[1]);
    const end = Number(m[2]);
    if (end > 30 || start >= end)
      throw new Error(`Interval ${p} needs start < end ≤ 30.`);
    return { start, end };
  });
}

export const INTERVAL_PRESETS = [
  { name: "Classic · 1-3, 2-6, 8-10, 15-18", input: "1-3,2-6,8-10,15-18" },
  { name: "Shuffled · 8-10, 1-3, 2-6, 15-18", input: "8-10,1-3,2-6,15-18" },
  { name: "Chain overlap · 1-4, 4-6, 5-9, 12-14", input: "1-4,4-6,5-9,12-14" },
  { name: "Duplicates · 2-5, 2-5, 3-4", input: "2-5,2-5,3-4" },
  { name: "Reverse order · 15-18, 8-10, 2-6, 1-3", input: "15-18,8-10,2-6,1-3" },
];

const fmtIv = (iv: Interval) => `[${iv.start},${iv.end}]`;
const fmtList = (list: Interval[]) => (list.length ? list.map(fmtIv).join(" ") : "(empty)");

function intervalOptimal(list: Interval[], broken: boolean): IntervalStep[] {
  const steps: IntervalStep[] = [];
  const maxEnd = Math.max(...list.map((i) => i.end));
  const working = broken ? [...list] : [...list].sort((a, b) => a.start - b.start || a.end - b.end);
  const output: Interval[] = [];
  let ops = 0;
  let active: Interval = working[0];
  let activeIdx = 0;
  const push = (message: string, pair: [number, number] | null, quiz?: Quiz, done = false) =>
    steps.push({
      kind: "intervals",
      working: working.map((w) => ({ ...w })),
      active: done ? null : activeIdx,
      pair,
      output: output.map((o) => ({ ...o })),
      maxEnd,
      ops,
      done,
      message,
      quiz,
      ...(done ? { result: `Merged: ${fmtList(output)}` } : {}),
    });
  push(
    broken
      ? "BROKEN: the sort step was deleted — the sweep trusts the input order. Watch it miss merges that are not adjacent."
      : "Sort by start time first — then one sweep is enough. The first interval becomes the active one.",
    null,
  );
  for (let i = 1; i < working.length; i++) {
    const next = working[i];
    ops++;
    if (next.start <= active.end) {
      const merged: Interval = { start: active.start, end: Math.max(active.end, next.end) };
      const prevActive = active;
      const quiz: Quiz = {
        question: `Active ${fmtIv(active)} vs next ${fmtIv(next)} — overlap? What happens?`,
        choices: [],
        answer: 0,
        why: `${next.start} ≤ ${active.end}, so they overlap: keep the smaller start and the larger end → ${fmtIv(merged)}.`,
      };
      const built = pick(
        `Merge into ${fmtIv(merged)}`,
        [
          `Push ${fmtIv(active)} to the output, start fresh with ${fmtIv(next)}`,
          `Discard ${fmtIv(next)} as contained`,
        ],
        i,
      );
      quiz.choices = [...built];
      quiz.answer = built.answer;
      active = merged;
      push(
        `${fmtIv(next)} starts at ${next.start} ≤ active end ${prevActive.end} — merge into ${fmtIv(merged)}.`,
        [activeIdx, i],
        quiz,
      );
    } else {
      const finished = active;
      const quiz: Quiz = {
        question: `Active ${fmtIv(active)} vs next ${fmtIv(next)} — overlap? What happens?`,
        choices: [],
        answer: 0,
        why: `${next.start} > ${active.end}: no later interval can overlap ${fmtIv(active)} (sorted by start), so it is final.`,
      };
      const built = pick(
        `Output ${fmtIv(active)}; ${fmtIv(next)} becomes active`,
        [
          `Merge into ${fmtIv({ start: active.start, end: next.end })} anyway`,
          `Discard ${fmtIv(next)}`,
        ],
        i,
      );
      quiz.choices = [...built];
      quiz.answer = built.answer;
      output.push(active);
      active = next;
      activeIdx = i;
      push(
        `${fmtIv(next)} starts after ${fmtIv(finished)} ends — output ${fmtIv(finished)} and continue.`,
        [i - 1, i],
        quiz,
      );
    }
  }
  output.push(active);
  push(
    broken
      ? `Broken sweep ends with ${fmtList(output)} — compare with the optimal pane.`
      : `Sweep complete in ${ops} comparisons: ${fmtList(output)}.`,
    null,
    undefined,
    true,
  );
  return steps;
}

export const intervalsOptimal = (list: Interval[]) => intervalOptimal(list, false);
export const intervalsBroken = (list: Interval[]) => intervalOptimal(list, true);

export function intervalsBrute(list: Interval[]): IntervalStep[] {
  const steps: IntervalStep[] = [];
  const maxEnd = Math.max(...list.map((i) => i.end));
  let working: Interval[] = list.map((iv) => ({ ...iv }));
  let ops = 0;
  const push = (message: string, pair: [number, number] | null, done = false) =>
    steps.push({
      kind: "intervals",
      working: working.map((w) => ({ ...w })),
      active: null,
      pair,
      output: [],
      maxEnd,
      ops,
      done,
      message,
      ...(done ? { result: `Merged: ${fmtList(working)}` } : {}),
    });
  push("Brute force: compare EVERY pair; whenever two overlap, merge them and restart the scan. Count the comparisons in the header.", null);
  let mergedSomething = true;
  while (mergedSomething) {
    mergedSomething = false;
    outer: for (let i = 0; i < working.length; i++) {
      for (let j = i + 1; j < working.length; j++) {
        ops++;
        const a = working[i];
        const b = working[j];
        const overlap = a.start <= b.end && b.start <= a.end;
        if (overlap) {
          const merged: Interval = {
            start: Math.min(a.start, b.start),
            end: Math.max(a.end, b.end),
          };
          push(
            `Pair ${fmtIv(a)} × ${fmtIv(b)} overlaps (comparison #${ops}) — merge into ${fmtIv(merged)} and restart.`,
            [i, j],
          );
          working = working.filter((_, k) => k !== j).map((w, k) => (k === i ? merged : w));
          mergedSomething = true;
          break outer;
        }
      }
    }
    if (!mergedSomething && working.length > 1) {
      // one clean full scan message is emitted by the final push below
    }
  }
  push(`No pair overlaps any more after ${ops} comparisons: ${fmtList(working)}. Same answer, far more redundant work.`, null, true);
  return steps;
}

/* ------------------------------------------------------------------ */
/* Course Schedule (topological sort / cycle detection)                */
/* ------------------------------------------------------------------ */

export type CourseStep = RaceStep & {
  kind: "course";
  n: number;
  edges: [number, number][]; // [from, to] prerequisite → course
  indeg: number[];
  queue: number[];
  doneNodes: number[];
  current: number | null;
  activeEdge: [number, number] | null;
  path: number[];
  possible: boolean | null;
};

export type CourseInput = { n: number; req: [number, number][] }; // [course, prerequisite]

export const COURSE_PRESETS: { name: string; input: CourseInput }[] = [
  {
    name: "DAG · 1←0, 2←0, 3←1, 3←2",
    input: { n: 4, req: [[1, 0], [2, 0], [3, 1], [3, 2]] },
  },
  {
    name: "Cycle · 1←0, 2←1, 0←2, 3←2",
    input: { n: 4, req: [[1, 0], [2, 1], [0, 2], [3, 2]] },
  },
  {
    name: "Chain of five · 1←0, 2←1, 3←2, 4←3",
    input: { n: 5, req: [[1, 0], [2, 1], [3, 2], [4, 3]] },
  },
  {
    name: "Fork-join · 3 needs 1 and 2, 4 needs 3",
    input: { n: 5, req: [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]] },
  },
];

const courseEdges = (input: CourseInput): [number, number][] =>
  input.req.map(([course, prereq]) => [prereq, course] as [number, number]);

export function courseKahn(input: CourseInput, broken = false): CourseStep[] {
  const edges = courseEdges(input);
  const n = input.n;
  const steps: CourseStep[] = [];
  const indeg = new Array(n).fill(0);
  for (const [, to] of edges) indeg[to]++;
  const queue: number[] = [];
  const doneNodes: number[] = [];
  let ops = 0;
  const push = (
    message: string,
    current: number | null = null,
    activeEdge: [number, number] | null = null,
    quiz?: Quiz,
    finished?: boolean,
  ) =>
    steps.push({
      kind: "course",
      n,
      edges,
      indeg: [...indeg],
      queue: [...queue],
      doneNodes: [...doneNodes],
      current,
      activeEdge,
      path: [],
      possible: finished === undefined ? null : finished,
      ops,
      done: finished !== undefined,
      message,
      quiz,
      ...(finished !== undefined
        ? { result: finished ? "Can finish all courses" : "Cycle — impossible" }
        : {}),
    });
  for (let v = 0; v < n; v++) if (indeg[v] === 0) queue.push(v);
  push(
    broken
      ? "BROKEN: the indegree-decrement line was deleted. Watch the queue drain and the algorithm wrongly declare a cycle."
      : `Kahn's algorithm: courses with indegree 0 can start now — queue = [${queue.join(", ")}].`,
  );
  while (queue.length) {
    const u = queue.shift()!;
    ops++;
    const quiz: Quiz = {
      question: `Queue front is ${u}. What does Kahn's algorithm do next?`,
      choices: [],
      answer: 0,
      why: `Take ${u} now (all its prerequisites are done), then relax its outgoing edges — neighbours whose indegree hits 0 join the queue.`,
    };
    const others = Array.from({ length: n }, (_, v) => v).filter(
      (v) => v !== u && !doneNodes.includes(v) && !queue.includes(v),
    );
    const built = pick(
      `Take course ${u}; decrement its successors`,
      [
        `Take ${others[0] ?? u} first — its prerequisites can be skipped`,
        `Stop: an empty-looking queue means a cycle`,
      ],
      u,
    );
    quiz.choices = [...built];
    quiz.answer = built.answer;
    doneNodes.push(u);
    push(`Take course ${u} (all prerequisites finished).`, u, null, quiz);
    for (const [from, to] of edges.filter((e) => e[0] === u)) {
      ops++;
      if (broken) {
        push(`Edge ${from}→${to}: indegree of ${to} should drop but the decrement is missing — stuck at ${indeg[to]}.`, u, [from, to]);
      } else {
        indeg[to]--;
        const joins = indeg[to] === 0;
        if (joins) queue.push(to);
        push(
          `Relax ${from}→${to}: indegree(${to}) = ${indeg[to]}${joins ? " — now available, enqueue" : ""}.`,
          u,
          [from, to],
        );
      }
    }
  }
  const possible = doneNodes.length === n;
  push(
    possible
      ? `All ${n} courses taken — a valid order exists: ${doneNodes.join(" → ")}.`
      : `Queue empty with ${n - doneNodes.length} course(s) left (
${doneNodes.length ? doneNodes.join(", ") : "none"} taken) — the rest form a cycle.`,
    null,
    null,
    undefined,
    possible,
  );
  return steps;
}

export function courseBrute(input: CourseInput): CourseStep[] {
  const edges = courseEdges(input);
  const n = input.n;
  const steps: CourseStep[] = [];
  let ops = 0;
  let possible: boolean | null = null;
  const prereqsOf = (course: number) =>
    input.req.filter(([c]) => c === course).map(([, p]) => p);
  const push = (message: string, path: number[], current: number | null, finished?: boolean) =>
    steps.push({
      kind: "course",
      n,
      edges,
      indeg: new Array(n).fill(0),
      queue: [],
      doneNodes: [],
      current,
      activeEdge:
        path.length >= 2 ? [path[path.length - 1], path[path.length - 2]] as [number, number] : null,
      path: [...path],
      possible: finished === undefined ? null : finished,
      ops,
      done: finished !== undefined,
      message,
      ...(finished !== undefined
        ? { result: finished ? "Can finish all courses" : "Cycle — impossible" }
        : {}),
    });
  push("Brute force: DFS from every course along prerequisite edges, remembering only the current path (no memo). Repeated subtrees get re-walked — count the visits.", [], null);
  let cycleFound = false;
  const dfs = (u: number, path: number[]) => {
    if (cycleFound) return;
    ops++;
    push(`Visit ${u} (path ${path.join(" → ")}${path.length ? " → " : ""}${u}).`, [...path, u], u);
    for (const p of prereqsOf(u)) {
      if (path.includes(p) || p === u) {
        ops++;
        cycleFound = true;
        possible = false;
        push(`Back edge to ${p}, already on the current path (${[...path, u].join(" → ")}) — cycle detected.`, [...path, u], u);
        return;
      }
      dfs(p, [...path, u]);
      if (cycleFound) return;
    }
    push(`Dead end at ${u}: no (new) prerequisite left on this path — backtrack.`, [...path, u], u);
  };
  for (let s = 0; s < n && !cycleFound; s++) dfs(s, []);
  if (!cycleFound) possible = true;
  push(
    possible
      ? `Every DFS tree bottomed out without revisiting a path node — no cycle after ${ops} visits.`
      : `Brute-force DFS found the cycle after ${ops} visits.`,
    [],
    null,
    possible ?? false,
  );
  return steps;
}
