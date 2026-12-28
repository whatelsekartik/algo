// In-browser Python via Pyodide (MPL-2.0), loaded from CDN at runtime —
// no Pyodide code is bundled into Algoground. The runtime (~7 MB wasm +
// stdlib) runs in a Web Worker so the page stays responsive, and learner
// code never leaves the browser. If the CDN or Worker is unavailable,
// runPython rejects with PyodideLoadError and callers fall back (remote
// Judge0 runner, or copy-paste into the hosted Pyodide console).

export const PYODIDE_VERSION = "314.0.8";
export const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/npm/pyodide@${PYODIDE_VERSION}/`;

/** The runtime itself could not be loaded (CDN, Worker, timeout). */
export class PyodideLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PyodideLoadError";
  }
}

/** Python started but the submitted code raised. `stdout` keeps any output
 * produced before the failure; the message carries the traceback tail. */
export class PyodideRunError extends Error {
  stdout: string;
  constructor(message: string, stdout = "") {
    super(message);
    this.name = "PyodideRunError";
    this.stdout = stdout;
  }
}

/**
 * Worker script for `indexURL` (a directory containing pyodide.mjs).
 * Protocol: in { id, code, stdin }; out { id, ok, stdout, stderr } or
 * { id, ok: false, stage: "load" | "run", error, stdout, stderr }, plus a
 * { id, progress: "ready" } message once the runtime has loaded. Runs are
 * serialized because Pyodide keeps one global interpreter per worker.
 * Exported so tests/pyodide.mjs can execute this exact source under Node
 * with a local package directory swapped in for the CDN URL.
 */
export function pyodideWorkerSource(indexURL: string): string {
  return [
    `const INDEX_URL = ${JSON.stringify(indexURL)};`,
    "let pyodidePromise = null;",
    "let queue = Promise.resolve();",
    "function loadPyodideOnce() {",
    "  if (!pyodidePromise) {",
    "    pyodidePromise = (async () => {",
    "      const mod = await import(INDEX_URL + 'pyodide.mjs');",
    "      const py = await mod.loadPyodide({ indexURL: INDEX_URL });",
    "      return py;",
    "    })();",
    "  }",
    "  return pyodidePromise;",
    "}",
    "function flushQuietly(py) {",
    "  try { py.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()'); } catch (_) {}",
    "}",
    "async function runOne(id, code, stdin) {",
    "  let py;",
    "  try { py = await loadPyodideOnce(); }",
    "  catch (e) {",
    "    const err = new Error(String((e && e.message) || e).slice(0, 4000));",
    "    err.stage = 'load';",
    "    throw err;",
    "  }",
    "  self.postMessage({ id, progress: 'ready' });",
    "  let out = '';",
    "  let errOut = '';",
    "  py.setStdout({ batched: (s) => { out += s + '\\n'; } });",
    "  py.setStderr({ batched: (s) => { errOut += s + '\\n'; } });",
    "  py.globals.set('_algoground_stdin', stdin || '');",
    "  try {",
    "    py.runPython('import sys, io; sys.stdin = io.StringIO(_algoground_stdin)');",
    "    py.runPython(code);",
    "  } catch (e) {",
    "    flushQuietly(py);",
    "    const text = errOut.trim() || String((e && e.message) || e).trim();",
    "    const err = new Error(text.slice(-4000) || 'Python error');",
    "    err.stage = 'run';",
    "    err.stdout = out;",
    "    err.stderr = errOut;",
    "    throw err;",
    "  }",
    "  flushQuietly(py);",
    "  return { stdout: out, stderr: errOut };",
    "}",
    "self.onmessage = (e) => {",
    "  const { id, code, stdin } = e.data || {};",
    "  queue = queue.then(() => runOne(id, code, stdin)).then(",
    "    (r) => self.postMessage({ id, ok: true, stdout: r.stdout, stderr: r.stderr }),",
    "    (err) => self.postMessage({",
    "      id, ok: false, stage: (err && err.stage) || 'run',",
    "      error: String((err && err.message) || err).slice(0, 4000),",
    "      stdout: (err && err.stdout) || '', stderr: (err && err.stderr) || '',",
    "    })",
    "  );",
    "};",
    "",
  ].join("\n");
}

type RunResult = { stdout: string; stderr: string };
type Pending = {
  resolve: (value: RunResult) => void;
  reject: (error: unknown) => void;
  timer: ReturnType<typeof setTimeout>;
  onProgress?: (stage: string) => void;
};

let worker: Worker | null = null;
let sequence = 0;
const pending = new Map<number, Pending>();

function failAll(error: PyodideLoadError) {
  for (const [id, entry] of pending) {
    clearTimeout(entry.timer);
    pending.delete(id);
    entry.reject(error);
  }
}

function ensureWorker(): Worker {
  if (worker) return worker;
  if (typeof Worker === "undefined") {
    throw new PyodideLoadError(
      "Web Workers are unavailable in this browser, so Python cannot run locally.",
    );
  }
  const created = new Worker(
    URL.createObjectURL(
      new Blob([pyodideWorkerSource(PYODIDE_INDEX_URL)], {
        type: "text/javascript",
      }),
    ),
    { type: "module" },
  );
  created.onmessage = (event) => {
    const data = event.data || {};
    const entry = pending.get(data.id);
    if (!entry) return;
    if (data.progress) {
      entry.onProgress?.(String(data.progress));
      return;
    }
    pending.delete(data.id);
    clearTimeout(entry.timer);
    if (data.ok) {
      entry.resolve({
        stdout: String(data.stdout || ""),
        stderr: String(data.stderr || ""),
      });
    } else if (data.stage === "load") {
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
        ),
      );
    }
  };
  created.onerror = () => {
    if (worker === created) worker = null;
    failAll(
      new PyodideLoadError(
        "The Python worker failed to start (the Pyodide CDN may be unreachable).",
      ),
    );
  };
  worker = created;
  return created;
}

/**
 * Run Python source in the browser worker. Resolves with captured
 * stdout/stderr; rejects with PyodideLoadError (runtime unavailable —
 * try the remote runner / hosted console) or PyodideRunError (the code
 * itself failed). Default timeout covers first-run CDN download.
 */
export function runPython(
  code: string,
  stdin = "",
  options: { timeoutMs?: number; onProgress?: (stage: string) => void } = {},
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
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(
        new PyodideLoadError(
          "Python timed out — the runtime may still be downloading. Try again in a moment.",
        ),
      );
    }, options.timeoutMs ?? 120_000);
    pending.set(id, { resolve, reject, timer, onProgress: options.onProgress });
    target.postMessage({ id, code, stdin });
  });
}
