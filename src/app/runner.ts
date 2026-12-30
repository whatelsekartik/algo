import type { execute as evaluate } from "./isolate";
import { runPython } from "./pyodide-run.ts";

// Single execution front door:
//   JavaScript  -> QuickJS worker (isolate.ts): hard `shouldInterrupt`
//                  budget (executionBudget: 850 ms deadline + poll cap)
//                  inside the VM, plus the 4s worker termination below,
//                  so an infinite JS loop cannot freeze the UI.
//   Python      -> Pyodide worker (python.worker.ts via pyodide-run.ts):
//                  lazy same-origin asset load, 5s execution cap enforced by worker
//                  termination, stdout byte-capped in the worker.
//   C++ / Java  -> Judge0 only, via /api/execute (evaluation.remote).
//                  No JSCPP / wasm-clang / CheerpJ — never bundled.
export const execute: typeof evaluate = (code, a, t, script = false) =>
  new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./isolate.ts", import.meta.url));
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new Error("Sandbox timed out."));
    }, 4000);
    function dispose() {
      clearTimeout(timer);
      worker.terminate();
    }
    worker.onerror = () => {
      dispose();
      reject(new Error("Sandbox failed to load. Try reloading the page."));
    };
    worker.onmessage = (e) => {
      dispose();
      if (e.data.error) reject(new Error(e.data.error));
      else resolve(e.data.result);
    };
    worker.postMessage([code, a, t, script]);
  });

export {
  preloadPython,
  PyodideLoadError,
  PyodideRunError,
  PYTHON_EXEC_TIMEOUT_MS,
  PYTHON_LOAD_TIMEOUT_MS,
  type RunResult,
} from "./pyodide-run.ts";

/**
 * Run Python source in the shared Pyodide worker. Callers build any
 * harness themselves (script with mocked stdin, or a JSON function-call
 * harness) and compare stdout against expected answers OUTSIDE the
 * worker. Rejects with PyodideLoadError when the runtime cannot load
 * (offline / unavailable assets) so callers can retry locally.
 */
export const executePython: typeof runPython = runPython;
