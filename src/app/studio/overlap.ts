// Overlapping-subproblem / cache-hit detection over a validated Studio
// trace. Pure: no React, no DOM — unit tested directly.
//
// A "call occurrence" is one canonical subproblem request, derived from
// exactly the signals the pack traces already emit:
//   * DP table writes      -> fn "table", args [row, col]   (step.cell)
//   * recursion tree calls -> fn parsed from the node tag    (nodes[current])
//   * stack-only traces    -> fn parsed from the stack top   (patch.stack)
// Canonical key = fn + normalized args (object keys sorted, whitespace
// trimmed), so fib( 5 ) and fib(5) collide, as they should.
//
// Status semantics, readable in grayscale:
//   compute   first time this key is seen (solid outline)
//   recompute key seen before and recomputed anyway (inverted / dashed)
//   hit       key seen before and served from a memo/cache (hatched)
// A hit is recognized from the trace itself: type/message mentions
// cache/memo/hit/already, or vars mark cacheHit/hit. Cell reads (deps)
// never create occurrences — a cell read by >= 2 later cells is "shared",
// the table-mode analogue of an overlapping subproblem.
import type { Scalar, Step } from "./events.ts";

export type CallStatus = "compute" | "recompute" | "hit";
export type CallOccurrence = {
  step: number;
  key: string;
  fn: string;
  args: Scalar[];
  status: CallStatus;
  node?: number;
};
export type OverlapAnalysis = {
  occurrences: CallOccurrence[];
  /** stepIndex -> status of the occurrence on that step (final player pos). */
  byStep: Map<number, CallStatus>;
  /** canonical key -> status of its most recent occurrence. */
  byKey: Map<string, CallStatus>;
  /** tree node id -> status of the call that created it. */
  nodeMarks: Map<number, CallStatus>;
  /** "r,c" -> how many later cells read it (deps). */
  cellReads: Map<string, number>;
  counts: {
    total: number;
    unique: number;
    recomputed: number;
    cacheHits: number;
    callsSaved: number;
  };
};

const normalize = (x: unknown): unknown => {
  if (Array.isArray(x)) return x.map(normalize);
  if (x && typeof x === "object")
    return Object.fromEntries(
      Object.keys(x as object)
        .sort()
        .map((k) => [k.trim(), normalize((x as Record<string, unknown>)[k])]),
    );
  if (typeof x === "string") return x.trim();
  return x;
};

/** Canonical cache key: fn + normalized args, JSON-stable. */
export function canonicalKey(fn: string, args: unknown[]): string {
  return fn.trim() + "(" + JSON.stringify(normalize(args)) + ")";
}

/** Parse "fib(5, 2)" / "fib:5" / bare tags into [fn, args]. */
export function parseCallTag(tag: string): { fn: string; args: Scalar[] } {
  const t = tag.trim();
  const call = t.match(/^([A-Za-z_$][\w$]*)\((.*)\)$/);
  if (call) {
    const inner = call[2].trim();
    const args =
      inner === ""
        ? []
        : inner.split(",").map((a) => {
            const s = a.trim();
            const n = Number(s);
            return s !== "" && Number.isFinite(n) && String(n) === s ? n : s;
          });
    return { fn: call[1], args };
  }
  const labeled = t.match(/^([A-Za-z_$][\w$]*)\s*[:=]\s*(.+)$/);
  if (labeled) {
    const n = Number(labeled[2].trim());
    return {
      fn: labeled[1],
      args: [Number.isFinite(n) ? n : labeled[2].trim()],
    };
  }
  return { fn: "call", args: [t] };
}

const HIT_RE = /cache|memo|hit|already (known|computed|solved|seen)/i;
const CALL_RE = /call|enter|visit|expand|recurse/i;

function isHit(step: Step): boolean {
  const v = step.patch.vars || {};
  return (
    v.cacheHit === true ||
    v.hit === true ||
    v.cached === true ||
    HIT_RE.test(step.type + " " + step.message)
  );
}

type Derived = { fn: string; args: Scalar[]; node?: number };

function derive(step: Step): Derived | null {
  if (step.cell)
    return { fn: "table", args: [step.cell.at[0], step.cell.at[1]] };
  const p = step.patch;
  if (p.nodes?.length && p.current?.length) {
    const id = p.current[0];
    const tag = p.nodes[id];
    if (typeof tag === "string" && CALL_RE.test(step.type))
      return { ...parseCallTag(tag), node: id };
    if (typeof tag === "string" && step.type === "call")
      return { ...parseCallTag(tag), node: id };
  }
  if (p.stack?.length && CALL_RE.test(step.type)) {
    const top = p.stack[p.stack.length - 1];
    if (typeof top === "string") return parseCallTag(top);
    if (typeof top === "number" || typeof top === "boolean")
      return { fn: "call", args: [top] };
  }
  return null;
}

/** Core counting over an explicit occurrence stream (unit-test friendly). */
export function countOccurrences(
  raw: { fn: string; args: unknown[]; hit?: boolean; step?: number; node?: number }[],
): OverlapAnalysis {
  const seen = new Map<string, number>();
  const occurrences: CallOccurrence[] = [];
  const byStep = new Map<number, CallStatus>();
  const byKey = new Map<string, CallStatus>();
  const nodeMarks = new Map<number, CallStatus>();
  let recomputed = 0,
    cacheHits = 0;
  raw.forEach((r, i) => {
    const key = canonicalKey(r.fn, r.args);
    const prior = seen.get(key) ?? 0;
    const status: CallStatus =
      prior === 0 ? "compute" : r.hit ? "hit" : "recompute";
    if (status === "recompute") recomputed++;
    if (status === "hit") cacheHits++;
    seen.set(key, prior + 1);
    const step = r.step ?? i;
    occurrences.push({
      step,
      key,
      fn: r.fn.trim(),
      args: r.args as Scalar[],
      status,
      ...(r.node !== undefined ? { node: r.node } : {}),
    });
    // Last occurrence on a step wins (a step derives at most one call,
    // but keep the map honest if callers feed denser streams).
    byStep.set(step, status);
    byKey.set(key, status);
    if (r.node !== undefined) nodeMarks.set(r.node, status);
  });
  return {
    occurrences,
    byStep,
    byKey,
    nodeMarks,
    cellReads: new Map(),
    counts: {
      total: occurrences.length,
      unique: seen.size,
      recomputed,
      cacheHits,
      callsSaved: cacheHits,
    },
  };
}

/** Analyze a full (or prefix) Studio trace. */
export function analyzeOverlap(steps: Step[]): OverlapAnalysis {
  const raw: Parameters<typeof countOccurrences>[0] = [];
  const reads = new Map<string, number>();
  steps.forEach((step, i) => {
    if (step.cell)
      for (const d of step.cell.deps) {
        const k = d.join(",");
        reads.set(k, (reads.get(k) ?? 0) + 1);
      }
    const d = derive(step);
    if (d) raw.push({ ...d, hit: isHit(step), step: i });
  });
  const out = countOccurrences(raw);
  out.cellReads = reads;
  return out;
}

/** Table cell visual status: shared = read by >= 2 later cells. */
export function cellStatus(
  a: OverlapAnalysis,
  key: string,
): "compute" | "shared" | "recompute" | "hit" | null {
  const st = a.byKey.get("table([" + key.split(",").join(",") + "])");
  if (st === "recompute" || st === "hit") return st;
  if ((a.cellReads.get(key) ?? 0) >= 2) return "shared";
  if (st) return "compute";
  return null;
}
