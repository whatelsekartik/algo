// Jump-to-Failure + Break-Your-Code logic. Pure and deterministic so the
// frame selection, edge-case generation and candidate picking are unit
// testable without a browser, Pyodide or QuickJS.
//
// Jump to Failure scans a trace for the first frame that explains a
// failure: an explicit error/exception/assert/step-limit event, in that
// priority order, falling back to the final frame when the run simply
// ended wrong (or when the caller passes the truncated flag).
//
// Break-Your-Code generates deterministic edge-case mutations of the
// learner's current input (staying inside the sandbox bounds: arrays
// <= 100 entries, integers within ±1,000,000, JSON <= 4096 chars), runs
// each through the existing tracer, then picks the smallest failing input
// — or, if none fail, the input with the worst (largest) frame count.

export type FrameLike = { type: string; message: string; line?: number };
export type FailurePoint = { index: number; reason: string };

const SIGNAL_ORDER: { re: RegExp; why: string }[] = [
  {
    re: /exception|error|throw|threw|undefined|TypeError|ReferenceError|IndexError|KeyError|ValueError|ZeroDivision/i,
    why: "exception",
  },
  { re: /assert|invariant|mismatch|expected/i, why: "assertion mismatch" },
  { re: /step limit|trace limit|frame cap|limit reached|truncated/i, why: "step limit" },
];

export function oneLineDiagnosis(step: FrameLike, why?: string): string {
  const msg = (step.message || "").replace(/\s+/g, " ").trim();
  const head = msg.split(/[.!?]\s/)[0].replace(/\.+$/, "");
  const label = why ? why + " — " : "";
  const line = step.line ? " (line " + step.line + ")" : "";
  return (label + (head || step.type) + line).slice(0, 240);
}

/** First frame that explains a failure, or null for a clean trace. */
export function findFailureFrame(
  frames: FrameLike[],
  opts: { truncated?: boolean } = {},
): FailurePoint | null {
  if (!frames.length) return null;
  for (const { re, why } of SIGNAL_ORDER) {
    const i = frames.findIndex((f) => re.test(f.type + " " + f.message));
    if (i >= 0) return { index: i, reason: why };
  }
  if (opts.truncated)
    return { index: frames.length - 1, reason: "step limit" };
  return null;
}

/**
 * Arena divergence: first index where a (broken) lane's visible verdict
 * differs from the expected lane at the same tick — message or result.
 * Falls back to the first index whose result is present and different,
 * then to the broken lane's final frame.
 */
export function firstDivergence<T extends { message: string; result?: string }>(
  lane: T[],
  expected: T[],
): FailurePoint | null {
  const n = Math.min(lane.length, expected.length);
  for (let i = 0; i < n; i++) {
    const a = lane[i],
      b = expected[i];
    if (
      a.result !== undefined &&
      b.result !== undefined &&
      a.result !== b.result
    )
      return { index: i, reason: "answer diverges from expected at this step" };
    if (a.result !== undefined && a.result !== b.result)
      return { index: i, reason: "answer diverges from expected at this step" };
  }
  for (let i = 0; i < n; i++)
    if (lane[i].message !== expected[i].message)
      return { index: i, reason: "first step that departs from the optimal trace" };
  if (lane.length !== expected.length && lane.length)
    return { index: lane.length - 1, reason: "trace length diverges from expected" };
  return lane.length ? { index: lane.length - 1, reason: "final frame" } : null;
}

/* ---------------- Break-Your-Code edge-case generator ---------------- */

export type EdgeCase = { name: string; input: unknown };

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const clampInt = (n: number) => Math.max(-1000000, Math.min(1000000, Math.trunc(n) || 0));

function mutateArray(a: unknown[], mode: string): unknown[] {
  const nums = a.map((v) => (typeof v === "number" ? clampInt(v) : v));
  const allNum = nums.every((v) => typeof v === "number");
  const n = (x: unknown, d = 1): number => (typeof x === "number" ? x : d);
  switch (mode) {
    case "empty":
      return [];
    case "single":
      return nums.slice(0, 1);
    case "all-duplicates":
      return allNum && nums.length ? Array(5).fill(nums[0]) : nums.slice(0, 3).map((v) => v);
    case "sorted":
      return allNum ? [...nums].sort((x, y) => n(x) - n(y)) : nums;
    case "reverse-sorted":
      return allNum ? [...nums].sort((x, y) => n(y) - n(x)) : [...nums].reverse();
    case "alternating-peaks": {
      const out: unknown[] = [];
      const size = Math.min(Math.max(nums.length, 5), 9);
      for (let i = 0; i < size; i++) out.push(i % 2 ? 1 : 9);
      return out;
    }
    case "skewed-deep":
      // Long monotone staircase — deep recursion / long-chain bait.
      return Array.from({ length: 10 }, (_, i) => i + 1);
    case "small-stress": {
      // Deterministic LCG, fixed seed: same candidates on every machine.
      let s = 42;
      const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
      return Array.from({ length: 8 }, () => Math.floor(rnd() * 10));
    }
    default:
      return nums;
  }
}

export const EDGE_CASE_NAMES = [
  "empty",
  "single",
  "all-duplicates",
  "sorted",
  "reverse-sorted",
  "alternating-peaks",
  "skewed-deep",
  "small-stress",
] as const;

/**
 * Mutate the primary array inside the learner's input (top-level array, or
 * the first array-valued field in object order — mirrors the tracer's
 * primary-array heuristic). Every candidate is re-checked against the
 * sandbox bounds; out-of-bounds candidates are dropped, never clamped
 * into lies.
 */
export function generateEdgeCases(input: unknown): EdgeCase[] {
  const findArray = (root: unknown): (() => unknown[]) | null => {
    if (Array.isArray(root) && root.every((v) => ["number", "string", "boolean"].includes(typeof v)))
      return () => root;
    if (root && typeof root === "object")
      for (const v of Object.values(root as Record<string, unknown>))
        if (Array.isArray(v)) return () => v;
    return null;
  };
  const target = findArray(input);
  if (!target) return [];
  const out: EdgeCase[] = [];
  for (const name of EDGE_CASE_NAMES) {
    const mutated = mutateArray(target(), name);
    const input2 = clone(input);
    if (Array.isArray(input2)) {
      (input2 as unknown[]).splice(0, input2.length, ...mutated);
    } else if (input2 && typeof input2 === "object") {
      for (const k of Object.keys(input2 as Record<string, unknown>))
        if (Array.isArray((input2 as Record<string, unknown>)[k])) {
          (input2 as Record<string, unknown>)[k] = mutated;
          break;
        }
    }
    if (withinSandboxBounds(input2)) out.push({ name, input: input2 });
  }
  return out;
}

/** Mirror of the Studio/tracer sandbox bounds (model.parseInput + caps). */
export function withinSandboxBounds(x: unknown, depth = 0): boolean {
  if (depth > 6) return false;
  if (Array.isArray(x)) return x.length <= 100 && x.every((v) => withinSandboxBounds(v, depth + 1));
  if (x && typeof x === "object")
    return Object.values(x).every((v) => withinSandboxBounds(v, depth + 1));
  return (
    x === null ||
    typeof x === "boolean" ||
    (typeof x === "string" && x.length <= 120) ||
    (typeof x === "number" && Number.isSafeInteger(x) && Math.abs(x) <= 1000000)
  );
}

export type BreakResult = {
  name: string;
  input: unknown;
  failed: boolean;
  frames: number;
  error?: string;
};

/**
 * Pick the candidate to inspect: smallest failing input (by JSON size,
 * then generator order), otherwise the worst operation count (most
 * frames, then generator order). Returns the index into results.
 */
export function pickBreakCandidate(results: BreakResult[]): number {
  if (!results.length) return -1;
  let bestFail = -1,
    bestFailSize = Infinity;
  results.forEach((r, i) => {
    if (!r.failed) return;
    const size = JSON.stringify(r.input).length;
    if (size < bestFailSize) {
      bestFailSize = size;
      bestFail = i;
    }
  });
  if (bestFail >= 0) return bestFail;
  let worst = 0;
  results.forEach((r, i) => {
    if (r.frames > results[worst].frames) worst = i;
  });
  return worst;
}
