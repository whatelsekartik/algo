// Shared Node harness: runs the real src/app/python.worker.ts under
// worker_threads with the local npm Pyodide package swapped in for the
// CDN URL (via __AG_PYODIDE_INDEX_URL__), exactly as the browser worker
// would load it. Used by tests/pyodide.mjs and tests/own-trace.mjs.
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Worker } from "node:worker_threads";

const root = new URL("..", import.meta.url).pathname;
export const pyodidePkgDir = join(root, "node_modules", "pyodide");
export const hasPyodidePkg = existsSync(join(pyodidePkgDir, "pyodide.mjs"));

export async function startPyodideWorker() {
  const dir = mkdtempSync(join(tmpdir(), "ag-pyodide-"));
  const indexURL = pyodidePkgDir.endsWith("/") ? pyodidePkgDir : pyodidePkgDir + "/";
  const workerFile = pathToFileURL(join(root, "src/app/python.worker.ts")).href;
  writeFileSync(
    join(dir, "wrapper.mjs"),
    [
      'import { parentPort } from "node:worker_threads";',
      "globalThis.__AG_PYTHON_WORKER__ = true;",
      "globalThis.__AG_PYODIDE_INDEX_URL__ = " + JSON.stringify(indexURL) + ";",
      "let handler = null;",
      'Object.defineProperty(globalThis, "addEventListener", { configurable: true, writable: true, value: (e, fn) => { handler = fn; } });',
      "globalThis.postMessage = (m) => parentPort.postMessage(m);",
      'parentPort.on("message", (data) => { if (handler) handler({ data }); });',
      "await import(" + JSON.stringify(workerFile) + ");",
      "",
    ].join("\n"),
  );
  const worker = new Worker(join(dir, "wrapper.mjs"), { type: "module" });
  const waiters = new Map();
  worker.on("message", (m) => {
    if (m.progress || !waiters.has(m.id)) return;
    const w = waiters.get(m.id);
    waiters.delete(m.id);
    w(m);
  });
  const post = (msg, timeoutMs = 90000) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("worker timeout")), timeoutMs);
      waiters.set(msg.id, (m) => {
        clearTimeout(timer);
        resolve(m);
      });
      worker.postMessage(msg);
    });
  return {
    post,
    async terminate() {
      await worker.terminate();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
