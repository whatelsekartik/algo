// Trace-your-own-code: turn learner Python (sys.settrace under Pyodide) or
// JavaScript (acorn-instrumented snapshots executed in the QuickJS sandbox)
// into the same Step frames the pack renderers consume. Raw snapshots are
// sanitized to the exact scalar bounds validateSteps() enforces, mapped to
// a strip scene (primary array + pointer-like vars), and validated before
// they reach React — the worker/browser boundary stays untrusted.
import { parse } from "acorn";
import {
  validateSteps,
  type Scalar,
  type Step,
} from "./studio/events.ts";
import type { Run } from "./studio/sandbox.ts";

export const OWN_TRACE_FRAME_CAP = 800;

export type RawFrame = {
  line: number;
  vars: Record<string, unknown>;
  fn?: string;
};

/* ---------------- sanitization + scene adapter ---------------- */

function scalar(x: unknown): Scalar | undefined {
  if (x === null || typeof x === "boolean") return x;
  if (typeof x === "number") return Number.isFinite(x) ? x : null;
  if (typeof x === "string") return x.length > 300 ? x.slice(0, 300) : x;
  return undefined;
}

function shortJson(x: unknown): string {
  try {
    const s = JSON.stringify(x);
    return (s === undefined ? String(x) : s).slice(0, 300);
  } catch {
    return String(x).slice(0, 300);
  }
}

function sanitizeValue(x: unknown): Scalar | Scalar[] {
  const s = scalar(x);
  if (s !== undefined) return s;
  if (Array.isArray(x)) {
    return x.slice(0, 64).map((v) => {
      const sv = scalar(v);
      if (sv !== undefined) return sv;
      return Array.isArray(v) ? "[" + v.length + " items]" : shortJson(v);
    });
  }
  return shortJson(x);
}

export function sanitizeVars(
  raw: Record<string, unknown>,
): Record<string, Scalar | Scalar[]> {
  const out: Record<string, Scalar | Scalar[]> = {};
  for (const [k, v] of Object.entries(raw).slice(0, 40)) {
    out[k] = sanitizeValue(v);
  }
  return out;
}

const PRIMARY_NAMES = ["nums", "arr", "array", "a", "values", "data", "list", "xs"];
const POINTER_NAMES = new Set([
  "i", "j", "k", "l", "r", "p", "q",
  "lo", "hi", "low", "high", "left", "right", "mid", "start", "end",
]);

function pickPrimary(vars: Record<string, Scalar | Scalar[]>): Scalar[] {
  for (const name of PRIMARY_NAMES) {
    const v = vars[name];
    if (Array.isArray(v) && v.length > 0) return v;
  }
  let best: Scalar[] = [];
  for (const v of Object.values(vars)) {
    if (Array.isArray(v) && v.length > best.length) best = v;
  }
  return best;
}

function pointerIndices(
  vars: Record<string, Scalar | Scalar[]>,
  values: Scalar[],
): number[] {
  const found: number[] = [];
  for (const [name, v] of Object.entries(vars)) {
    if (!POINTER_NAMES.has(name)) continue;
    if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < values.length) {
      if (!found.includes(v)) found.push(v);
    }
    if (found.length >= 6) break;
  }
  return found;
}

/** Raw snapshots -> validated Steps (strip scene: primary array + pointers). */
export function framesToSteps(frames: RawFrame[], lineCount: number): Step[] {
  const cap = Math.max(1, lineCount);
  const steps = frames.slice(0, OWN_TRACE_FRAME_CAP).map((f) => {
    const vars = sanitizeVars(f.vars || {});
    const values = pickPrimary(vars);
    const line = Math.max(1, Math.min(cap, Math.trunc(f.line) || 1));
    return {
      type: "visit",
      message: f.fn ? "in " + f.fn + "()" : "",
      source: line,
      line,
      patch: { values, vars, active: pointerIndices(vars, values), fixed: [] },
    } satisfies Step;
  });
  return validateSteps(steps);
}

export function framesToRun(
  frames: RawFrame[],
  lineCount: number,
  result: unknown,
  log: string,
  truncated = false,
): Run {
  return {
    log: log.slice(0, 3000),
    result,
    events: framesToSteps(frames, lineCount),
    truncated,
  };
}

/** Sandbox Run (JS path) -> raw frames for the shared adapter. */
export function runToFrames(run: Run): RawFrame[] {
  return run.events.map((ev) => ({
    line: ev.line || ev.source,
    vars: (ev.patch.vars || {}) as Record<string, unknown>,
    fn: ev.message || undefined,
  }));
}

/* ---------------- Python (Pyodide + sys.settrace) ---------------- */

const PYTHON_TRACER_HEAD = [
  "import sys, json",
  "class _Cap(Exception):",
  "    pass",
  "def _san(v, depth=0):",
  "    try:",
  '        if v is None or isinstance(v, (bool, int, str)):',
  '            return v[:300] if isinstance(v, str) else v',
  "        if isinstance(v, float):",
  '            return v if v == v and v not in (float("inf"), float("-inf")) else str(v)',
  "        if depth > 3:",
  '            return "..."',
  "        if isinstance(v, (list, tuple)):",
  "            return [_san(x, depth + 1) for x in list(v)[:24]]",
  "        if isinstance(v, dict):",
  "            return {str(k)[:40]: _san(x, depth + 1) for k, x in list(v.items())[:24]}",
  "        if isinstance(v, (set, frozenset)):",
  "            return [_san(x, depth + 1) for x in list(v)[:24]]",
  '        return "<" + type(v).__name__ + ">"',
  "    except Exception:",
  '        return "?"',
  "_frames = []",
  "def _tracer(frame, event, arg):",
  '    if frame.f_code.co_filename != "<own-code>":',
  "        return None",
  '    if event == "line":',
  "        if len(_frames) >= 800:",
  "            raise _Cap()",
  "        locs = {}",
  "        for k, v in frame.f_locals.items():",
  '            if not k.startswith("__"):',
  "                locs[k] = _san(v)",
  '        _frames.append({"line": frame.f_lineno, "fn": frame.f_code.co_name, "vars": locs})',
  "    return _tracer",
].join("\n");

const PYTHON_TRACER_TAIL = [
  '_data = json.loads(_DATA_JSON)',
  '_ns = {"__name__": "__main__", "data": _data, "input_data": _data}',
  "_result = None",
  "_error = None",
  "try:",
  '    _compiled = compile(_USER_CODE, "<own-code>", "exec")',
  "    sys.settrace(_tracer)",
  "    try:",
  "        exec(_compiled, _ns)",
  '        _solve = _ns.get("solve")',
  "        if callable(_solve):",
  "            _result = _san(_solve(_data))",
  "    finally:",
  "        sys.settrace(None)",
  "except _Cap:",
  '    _error = "Step limit reached (800 frames). Reduce the input size or loop count."',
  "except Exception as _e:",
  '    _error = type(_e).__name__ + ": " + str(_e)',
  'print("__OWNTRACE__" + json.dumps({"frames": _frames, "result": _result, "error": _error}))',
].join("\n");

/** Full Pyodide script: trace user code, emit one JSON sentinel line. */
export function buildPythonTraceScript(
  userCode: string,
  inputJson: string,
): string {
  return [
    PYTHON_TRACER_HEAD,
    "_USER_CODE = " + JSON.stringify(userCode),
    "_DATA_JSON = " + JSON.stringify(inputJson),
    PYTHON_TRACER_TAIL,
    "",
  ].join("\n");
}

export function parsePythonTraceOutput(stdout: string): {
  frames: RawFrame[];
  result: unknown;
  error: string | null;
  log: string;
} {
  const marker = "__OWNTRACE__";
  const at = stdout.lastIndexOf(marker);
  if (at < 0) {
    throw Error(
      "Python tracer produced no data. Output: " + stdout.slice(0, 500),
    );
  }
  const payload = JSON.parse(stdout.slice(at + marker.length).trim()) as {
    frames?: RawFrame[];
    result?: unknown;
    error?: string | null;
  };
  return {
    frames: Array.isArray(payload.frames) ? payload.frames : [],
    result: payload.result ?? null,
    error: payload.error ?? null,
    log: stdout.slice(0, at).trim(),
  };
}

/* ---------------- JavaScript (acorn instrumentation) ---------------- */

type AstNode = {
  type: string;
  start: number;
  end: number;
  loc?: { start: { line: number }; end: { line: number } };
  [key: string]: unknown;
};

const isNode = (x: unknown): x is AstNode =>
  !!x && typeof x === "object" && typeof (x as AstNode).type === "string";
const rec = (x: unknown): AstNode => (x ?? {}) as AstNode;
const list = (x: unknown): AstNode[] => (Array.isArray(x) ? (x as AstNode[]) : []);
const lineOf = (n: AstNode) => n.loc?.start.line ?? 1;

function walkOwn(
  node: AstNode,
  fn: string,
  visit: (node: AstNode, fn: string) => void,
) {
  const isFn =
    node.type === "FunctionDeclaration" ||
    node.type === "FunctionExpression" ||
    node.type === "ArrowFunctionExpression";
  const inner = isFn
    ? typeof rec(node.id).name === "string"
      ? (rec(node.id).name as string)
      : "anonymous"
    : fn;
  visit(node, inner);
  for (const key of Object.keys(node)) {
    if (key === "loc" || key === "range") continue;
    const child = node[key];
    if (Array.isArray(child)) {
      for (const c of child) if (isNode(c)) walkOwn(c, isNode(node) && isFn ? inner : fn, visit);
    } else if (isNode(child)) {
      walkOwn(child, isFn ? inner : fn, visit);
    }
  }
}

function collectPattern(p: AstNode | null, out: Set<string>) {
  if (!p) return;
  if (p.type === "Identifier" && typeof p.name === "string") out.add(p.name);
  else if (p.type === "ObjectPattern") {
    for (const prop of list(p.properties)) {
      collectPattern(isNode(prop.value) ? rec(prop.value) : prop, out);
    }
  } else if (p.type === "ArrayPattern") {
    for (const el of list(p.elements)) collectPattern(el, out);
  } else if (p.type === "RestElement" || p.type === "AssignmentPattern") {
    collectPattern(rec(p.argument ?? p.left), out);
  }
}

/**
 * Insert __snap(line, fn, entries) probes after declarations/expressions
 * and before returns — block-level statements only, so `if/else` and
 * single-statement loop bodies keep their exact semantics (probes are
 * pure reads anyway). Throws a located syntax error on unparsable code.
 */
export function instrumentJavaScript(code: string): {
  code: string;
  watch: string[];
} {
  let ast: AstNode;
  try {
    ast = parse(code, {
      ecmaVersion: "latest",
      sourceType: "script",
      locations: true,
    }) as unknown as AstNode;
  } catch (e) {
    const loc = (e as { loc?: { line: number; column: number } }).loc;
    throw Error(
      "Syntax error" +
        (loc ? " at line " + loc.line + ", column " + loc.column : "") +
        ": " +
        String((e as Error)?.message || e),
    );
  }

  const watchSet = new Set<string>();
  const collect = (node: AstNode) => {
    if (node.type === "VariableDeclarator") collectPattern(rec(node.id), watchSet);
    else if (
      node.type === "FunctionDeclaration" ||
      node.type === "FunctionExpression" ||
      node.type === "ArrowFunctionExpression"
    ) {
      if (typeof rec(node.id).name === "string") watchSet.add(rec(node.id).name as string);
      for (const param of list(node.params)) collectPattern(param, watchSet);
    } else if (node.type === "ClassDeclaration" || node.type === "ClassExpression") {
      if (typeof rec(node.id).name === "string") watchSet.add(rec(node.id).name as string);
    } else if (node.type === "CatchClause") {
      collectPattern(isNode(node.param) ? rec(node.param) : null, watchSet);
    }
  };
  walkOwn(ast, "", collect);
  const watch = [...watchSet].filter((n) => !n.startsWith("__")).slice(0, 40);
  const entries =
    "[" + watch.map((n) => "[" + JSON.stringify(n) + ",()=>" + n + "]").join(",") + "]";

  const insertions: { at: number; text: string }[] = [];
  const seen = new Set<string>();
  // Second walk with explicit parent tracking (insertion safety needs it).
  const emitSnap = (at: number, line: number, fn: string) => {
    const key = at + ":" + line + ":" + fn;
    if (seen.has(key)) return;
    seen.add(key);
    insertions.push({
      at,
      text: "__snap(" + line + "," + JSON.stringify(fn) + "," + entries + ");",
    });
  };
  const walk = (node: AstNode, parent: AstNode | null, fn: string) => {
    const isFn =
      node.type === "FunctionDeclaration" ||
      node.type === "FunctionExpression" ||
      node.type === "ArrowFunctionExpression";
    const inner = isFn
      ? typeof rec(node.id).name === "string"
        ? (rec(node.id).name as string)
        : "anonymous"
      : fn;
    const inBlock =
      parent !== null &&
      (parent.type === "BlockStatement" || parent.type === "Program");
    if (isFn) {
      const body = rec(node.body);
      if (body && body.type === "BlockStatement") {
        emitSnap(body.start + 1, lineOf(body), inner);
      }
    }
    if (inBlock) {
      if (node.type === "VariableDeclaration" || node.type === "ExpressionStatement") {
        emitSnap(node.end, lineOf(node), inner);
      } else if (node.type === "ReturnStatement") {
        emitSnap(node.start, lineOf(node), inner);
      }
    }
    for (const key of Object.keys(node)) {
      if (key === "loc" || key === "range") continue;
      const child = node[key];
      if (Array.isArray(child)) {
        for (const c of child) if (isNode(c)) walk(c, node, inner);
      } else if (isNode(child)) {
        walk(child, node, inner);
      }
    }
  };
  walk(ast, null, "");

  insertions.sort((a, b) => b.at - a.at);
  let out = code;
  for (const ins of insertions) {
    out = out.slice(0, ins.at) + ins.text + out.slice(ins.at);
  }
  return { code: out, watch };
}

// Appended after user code inside the sandbox IIFE. The function
// declaration is hoisted, so earlier probes can call it; it never throws
// (a probe must not change user-visible semantics) and it self-caps.
const JS_SNAP_TAIL = [
  "function __snap(line, fn, entries) {",
  "  try {",
  "    __snap.n = (__snap.n || 0) + 1;",
  "    if (__snap.n > 800) { truncated = true; return; }",
  "    var vars = {};",
  "    for (var i = 0; i < entries.length; i++) {",
  "      try { vars[entries[i][0]] = __snapSan(entries[i][1](), 0); } catch (e) {}",
  "    }",
  '    emit([], { type: "snap", message: fn || "", line: line || 0, vars: vars });',
  "  } catch (e) {}",
  "}",
  "function __snapSan(v, d) {",
  "  try {",
  '    if (v === null || typeof v === "boolean") return v;',
  '    if (typeof v === "string") return v.slice(0, 300);',
  '    if (typeof v === "number") return isFinite(v) ? v : null;',
  '    if (d > 3) return "...";',
  "    if (Array.isArray(v)) {",
  "      return v.slice(0, 64).map(function (x) {",
  "        var s = __snapSan(x, d + 1);",
  '        return Array.isArray(s) ? "[" + s.length + " items]" : s;',
  "      });",
  "    }",
  '    if (typeof v === "object") { try { return String(JSON.stringify(v)).slice(0, 300); } catch (e) { return "<object>"; } }',
  '    return "<" + typeof v + ">";',
  "  } catch (e) { return \"?\"; }",
  "}",
].join("\n");

/**
 * Instrumented code + hoisted probe helpers + solve(data) call, ready for
 * sandboxSource(..., script=true) via runner.execute(). DATA is embedded
 * as JSON; without a solve() the top-level statements still trace.
 */
export function buildJavaScriptHarness(code: string, input: unknown): string {
  const { code: instrumented } = instrumentJavaScript(code);
  return (
    instrumented +
    "\n" +
    JS_SNAP_TAIL +
    "\n;return (typeof solve === 'function' ? solve(" +
    JSON.stringify(input) +
    ") : undefined);"
  );
}
