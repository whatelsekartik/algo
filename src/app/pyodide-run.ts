// Client for the shared Pyodide worker (src/app/python.worker.ts) — the
// single lazy-loaded Python runtime behind runner.ts, #trace-your-code,
// the replay viewer and the Compare-Tools Python tab. The worker chunk
// is code-split by Next and Pyodide itself loads from the pinned runtime asset
// build at first use, so nothing Python-sized is in the initial bundle.
//
// Timeouts are stage-aware: the runtime asset download gets a generous load window,
// but once the runtime reports ready, execution is capped (default 5s)
// and the worker is TERMINATED on expiry — a wedged interpreter cannot
// be interrupted in-process. Load-stage failures reject with
// PyodideLoadError so callers can report the runtime failure;
// execution failures reject with PyodideRunError and surface as-is.

import { PYODIDE_INDEX_URL, PYODIDE_VERSION } from "./python-runtime.ts";

export { PYODIDE_INDEX_URL, PYODIDE_VERSION };

export const PYTHON_LOAD_TIMEOUT_MS = 60_000;
export const PYTHON_EXEC_TIMEOUT_MS = 5_000;
export const PYTHON_STDOUT_CAP = 64 * 1024;

/** The runtime itself could not be loaded (runtime asset, Worker, timeout). */
export class PyodideLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PyodideLoadError";
  }
}

/** Python started but the submitted code raised or timed out. */
export class PyodideRunError extends Error {
  stdout: string;
  stderr: string;
  constructor(message: string, stdout = "", stderr = "") {
    super(message);
    this.name = "PyodideRunError";
    this.stdout = stdout;
    this.stderr = stderr;
  }
}

export type RunResult = { stdout: string; stderr: string; truncated: boolean };

type Pending = {
  kind: "run" | "load";
  resolve: (value: RunResult) => void;
  reject: (error: unknown) => void;
  timeoutMs: number;
  onProgress?: (stage: string) => void;
  loadTimer: ReturnType<typeof setTimeout>;
  execTimer?: ReturnType<typeof setTimeout>;
};

let worker: Worker | null = null;
let loaded = false;
let sequence = 0;
let preloadPromise: Promise<RunResult> | null = null;
const pending = new Map<number, Pending>();

function clearTimers(entry: Pending) {
  clearTimeout(entry.loadTimer);
  if (entry.execTimer) clearTimeout(entry.execTimer);
}

function failAll(error: PyodideLoadError, exceptId?: number) {
  for (const [id, entry] of pending) {
    if (id === exceptId) continue;
    pending.delete(id);
    clearTimers(entry);
    entry.reject(error);
  }
}

function killWorker() {
  loaded = false;
  preloadPromise = null;
  if (worker) {
    worker.terminate();
    worker = null;
  }
}

function ensureWorker(): Worker {
  if (worker) return worker;
  if (typeof Worker === "undefined") {
    throw new PyodideLoadError(
      "Web Workers are unavailable in this browser, so Python cannot run locally.",
    );
  }
  const created = new Worker(new URL("./python.worker.ts", import.meta.url), {
    type: "module",
  });
  created.onmessage = (event) => {
    if (worker !== created) return;
    const data = (event.data || {}) as Record<string, unknown>;
    const id = data.id as number;
    const entry = pending.get(id);
    if (!entry) return;
    if (data.progress === "ready") {
      loaded = true;
      clearTimeout(entry.loadTimer);
      entry.onProgress?.("ready");
      // Execution clock starts once the runtime is usable; expiry kills
      // the worker (the interpreter only exists inside it).
      entry.execTimer = setTimeout(() => {
        pending.delete(id);
        killWorker();
        if (entry.kind === "load") {
          entry.reject(
            new PyodideLoadError("Python runtime failed to start in time."),
          );
        } else {
          entry.reject(
            new PyodideRunError(
              "Execution timed out after " +
                Math.round(entry.timeoutMs / 1000) +
                " seconds — check for an infinite loop.",
            ),
          );
        }
        failAll(new PyodideLoadError("The Python worker was terminated."), id);
      }, entry.timeoutMs);
      return;
    }
    pending.delete(id);
    clearTimers(entry);
    if (data.ok) {
      entry.resolve({
        stdout: String(data.stdout || "").slice(0, PYTHON_STDOUT_CAP),
        stderr: String(data.stderr || ""),
        truncated: Boolean(data.truncated),
      });
    } else if (data.stage === "load") {
      killWorker();
      failAll(
        new PyodideLoadError("Python runtime could not load; please retry."),
      );
      entry.reject(
        new PyodideLoadError(
          String(data.error || "Could not load the Python runtime."),
        ),
      );
    } else {
      entry.reject(
        new PyodideRunError(
          String(data.error || "Python error"),
          String(data.stdout || ""),
          String(data.stderr || ""),
        ),
      );
    }
  };
  created.onerror = () => {
    if (worker !== created) return;
    killWorker();
    failAll(
      new PyodideLoadError(
        "The Python worker failed to start (the Pyodide runtime asset may be unreachable).",
      ),
    );
  };
  worker = created;
  return created;
}

function send(
  kind: "run" | "load",
  message: Record<string, unknown>,
  timeoutMs: number,
  onProgress?: (stage: string) => void,
): Promise<RunResult> {
  return new Promise((resolve, reject) => {
    let target: Worker;
    try {
      target = ensureWorker();
    } catch (error) {
      reject(
        error instanceof PyodideLoadError
          ? error
          : new PyodideLoadError(String((error as Error)?.message || error)),
      );
      return;
    }
    const id = ++sequence;
    const entry: Pending = {
      kind,
      resolve,
      reject,
      timeoutMs,
      onProgress,
      loadTimer: setTimeout(() => {
        pending.delete(id);
        killWorker();
        reject(
          new PyodideLoadError(
            "Python runtime timed out while loading (runtime asset unreachable?). " +
              "Check your connection — reload and retry.",
          ),
        );
        failAll(new PyodideLoadError("The Python worker was terminated."), id);
      }, PYTHON_LOAD_TIMEOUT_MS),
    };
    pending.set(id, entry);
    try {
      target.postMessage({ ...message, id });
    } catch (error) {
      killWorker();
      failAll(
        new PyodideLoadError(
          "Python worker could not accept the request: " + String(error),
        ),
      );
    }
  });
}

/**
 * Warm the runtime without running learner code. Call when the user
 * switches to Python so the runtime asset download happens behind a loading
 * status, not on the Run click. Concurrent calls share one warmup.
 */
export function preloadPython(
  options: {
    onProgress?: (stage: string) => void;
  } = {},
): Promise<RunResult> {
  if (loaded && worker)
    return Promise.resolve({ stdout: "", stderr: "", truncated: false });
  if (preloadPromise) return preloadPromise;
  const p = send(
    "load",
    { type: "load" },
    PYTHON_EXEC_TIMEOUT_MS,
    options.onProgress,
  );
  preloadPromise = p;
  p.then(
    () => {
      if (preloadPromise === p) preloadPromise = null;
    },
    () => {
      if (preloadPromise === p) preloadPromise = null;
    },
  );
  return p;
}

/**
 * Run Python source (script, mocked stdin, or a JSON function-call
 * harness built by the caller) in the shared worker. Resolves with
 * captured stdout/stderr (byte-capped in the worker); rejects with
 * PyodideLoadError (runtime unavailable; retry locally) or
 * PyodideRunError (code failed / execution timeout). Comparing output
 * against expected answers is the caller's job, outside the worker.
 */
export function runPython(
  code: string,
  stdin = "",
  options: { timeoutMs?: number; onProgress?: (stage: string) => void } = {},
): Promise<RunResult> {
  return send(
    "run",
    { type: "run", code, stdin },
    options.timeoutMs ?? PYTHON_EXEC_TIMEOUT_MS,
    options.onProgress,
  );
}
