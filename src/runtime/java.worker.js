// Restrict the TeaVM file shim to the pinned compiler assets. Static downloads
// may carry the existing same-origin preview session, but cannot follow redirects.
importScripts("./asset-fetch.js");
self.installRuntimeAssetFetch(new URL("./teavm/", self.location.href), [
  "compiler.wasm",
  "compiler.wasm-deobfuscator.wasm",
  "compile-classlib-teavm.bin",
  "runtime-classlib-teavm.bin",
]);
delete self.installRuntimeAssetFetch;
importScripts("./worker-java.js");
