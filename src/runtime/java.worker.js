// The vendor worker runs javac and TeaVM in-process. Keep the browser's
// filesystem/network outside the learner's program: the TeaVM file shim can
// otherwise fetch arbitrary URLs when a file does not exist in its virtual FS.
const base = new URL("./teavm/", self.location.href);
const originalFetch = self.fetch.bind(self);
const assetNames = new Set([
  "compiler.wasm",
  "compiler.wasm-deobfuscator.wasm",
  "compile-classlib-teavm.bin",
  "runtime-classlib-teavm.bin",
]);
self.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input, base);
  const name = url.href.slice(base.href.length);
  if (
    !url.href.startsWith(base.href) ||
    !assetNames.has(name) ||
    (init?.method || (input instanceof Request ? input.method : "GET")) !==
      "GET"
  ) {
    return Promise.reject(
      new Error("Network and host files are unavailable in Java."),
    );
  }
  return originalFetch(url, { credentials: "omit", redirect: "error" });
};
importScripts("./worker-java.js");
