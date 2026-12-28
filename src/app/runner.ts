import type { execute as evaluate } from "./isolate";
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
