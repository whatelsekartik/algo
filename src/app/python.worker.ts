// The ONE Pyodide worker for Algoground (MPL-2.0). Bundled by Next as a
// separate worker chunk; Pyodide itself is NOT bundled — at first use the
// worker dynamically imports the pinned build from jsDelivr, so no
// Pyodide code/wasm enters the initial page bundle and learner code never
// leaves the browser. Dynamic import goes through a Function-constructed
// importer so no bundler tries to resolve the CDN URL at build time.
//
// Protocol (client: src/app/pyodide-run.ts):
//   in  { id, type: "load" }                    warm the runtime
//   in  { id, type: "run", code, stdin }        execute (type defaults run)
//   out { id, progress: "ready" }               runtime loaded
//   out { id, ok: true, stdout, stderr, truncated }
//   out { id, ok: false, stage: "load"|"run", error, stdout, stderr }
// Runs are serialized: one global interpreter per worker. Stdout/stderr
// are byte-capped here in the worker; the client enforces the execution
// timeout by terminating this worker (a hung interpreter cannot be
// interrupted in-process). No COOP/COEP is required — single-threaded
// Pyodide works without SharedArrayBuffer, so page isolation headers
// (and therefore Razorpay checkout / OAuth popups) are untouched.
//
// This module also exports attachPythonWorker + the pinned constants so
// tests/pyodide.mjs can drive the exact same code under Node
// worker_threads with a local Pyodide package via __AG_PYODIDE_INDEX_URL__.

export const PYODIDE_VERSION = "314.0.8";
const CDN_INDEX_URL = `https://cdn.jsdelivr.net/npm/pyodide@${PYODIDE_VERSION}/`;

export const STDOUT_CAP_BYTES = 64 * 1024;
export const STDERR_CAP_BYTES = 16 * 1024;

export type PythonWorkerHost = {
  postMessage: (message: unknown) => void;
  setOnMessage: (handler: (data: unknown) => void) => void;
};

type InMessage = {
  id?: number;
  type?: string;
  code?: string;
  stdin?: string;
};

const dynamicImport = new Function(
  "specifier",
  "return import(specifier)",
) as (specifier: string) => Promise<Record<string, unknown>>;

export function attachPythonWorker(host: PythonWorkerHost, indexURL: string) {
  let pyodidePromise: Promise<unknown> | null = null;
  let queue: Promise<void> = Promise.resolve();

  const loadOnce = () => {
    if (!pyodidePromise) {
      pyodidePromise = (async () => {
        const mod = (await dynamicImport(indexURL + "pyodide.mjs")) as {
          loadPyodide: (opts: { indexURL: string }) => Promise<never>;
        };
        return mod.loadPyodide({ indexURL });
      })().catch((e) => {
        pyodidePromise = null; // allow a later retry with a fresh worker
        throw e;
      });
    }
    return pyodidePromise;
  };

  const capped = (cap: number) => {
    let text = "";
    let bytes = 0;
    let truncated = false;
    return {
      push(chunk: string) {
        if (truncated) return;
        const size = new TextEncoder().encode(chunk).length;
        if (bytes + size <= cap) {
          text += chunk;
          bytes += size;
        } else {
          const room = Math.max(0, cap - bytes);
          // ASCII-safe approximation: cap by chars, never exceed by much.
          text += chunk.slice(0, room);
          truncated = true;
        }
      },
      get text() {
        return text;
      },
      get truncated() {
        return truncated;
      },
    };
  };

  async function handle(msg: InMessage) {
    const id = msg.id;
    const fail = (
      stage: "load" | "run",
      error: unknown,
      stdout = "",
      stderr = "",
      truncated = false,
    ) =>
      host.postMessage({
        id,
        ok: false,
        stage,
        error: String((error as Error)?.message || error).slice(0, 4000),
        stdout,
        stderr,
        truncated,
      });
    let py: {
      setStdout: (s: unknown) => void;
      setStderr: (s: unknown) => void;
      globals: { set: (k: string, v: unknown) => void };
      runPython: (code: string) => unknown;
    };
    try {
      py = (await loadOnce()) as typeof py;
    } catch (e) {
      fail("load", e);
      return;
    }
    host.postMessage({ id, progress: "ready" });
    if (msg.type === "load") {
      host.postMessage({ id, ok: true, stdout: "", stderr: "", truncated: false });
      return;
    }
    const out = capped(STDOUT_CAP_BYTES);
    const errOut = capped(STDERR_CAP_BYTES);
    py.setStdout({ batched: (s: string) => out.push(s + "\n") });
    py.setStderr({ batched: (s: string) => errOut.push(s + "\n") });
    py.globals.set("_algoground_stdin", msg.stdin || "");
    try {
      py.runPython(
        "import sys, io; sys.stdin = io.StringIO(_algoground_stdin)",
      );
      py.runPython(String(msg.code || ""));
    } catch (e) {
      try {
        py.runPython("import sys; sys.stdout.flush(); sys.stderr.flush()");
      } catch {
        /* interpreter may be wedged; the client timeout terminates us */
      }
      const text = errOut.text.trim() || String((e as Error)?.message || e).trim();
      fail("run", text.slice(-4000) || "Python error", out.text, errOut.text, out.truncated);
      return;
    }
    host.postMessage({
      id,
      ok: true,
      stdout: out.text,
      stderr: errOut.text,
      truncated: out.truncated,
    });
  }

  host.setOnMessage((data) => {
    const msg = (data || {}) as InMessage;
    queue = queue.then(() => handle(msg));
  });
}

/* Auto-attach when running as a real Web Worker (or under the Node test
   shim, which sets __AG_PYTHON_WORKER__). In the main window this module
   only contributes constants, so importing it there is inert. */
const g = globalThis as unknown as Record<string, unknown> & {
  addEventListener?: (type: string, fn: (e: { data: unknown }) => void) => void;
};
const indexOverride =
  typeof g.__AG_PYODIDE_INDEX_URL__ === "string"
    ? (g.__AG_PYODIDE_INDEX_URL__ as string)
    : undefined;
export const PYODIDE_INDEX_URL = indexOverride ?? CDN_INDEX_URL;

if (
  typeof g.window === "undefined" &&
  typeof g.document === "undefined" &&
  (g.__AG_PYTHON_WORKER__ === true ||
    (typeof g.postMessage === "function" &&
      typeof g.addEventListener === "function"))
) {
  attachPythonWorker(
    {
      postMessage: (m) => (g.postMessage as (x: unknown) => void)(m),
      setOnMessage: (fn) => {
        if (typeof g.addEventListener === "function")
          g.addEventListener("message", (e) => fn(e.data));
        else g.onmessage = (e: { data: unknown }) => fn(e.data);
      },
    },
    PYODIDE_INDEX_URL,
  );
}
