// Runs in a dedicated classic worker; no compiler/runtime code enters the UI bundle.
importScripts("./asset-fetch.js");
self.installRuntimeAssetFetch(new URL("./", self.location.href), [
  "runtime-manifest.v1.json",
  "bin/memfs.wasm.gz",
  "bin/clang.wasm.gz",
  "bin/lld.wasm.gz",
  "bin/sysroot.tar.gz",
]);
delete self.installRuntimeAssetFetch;
importScripts("./clang-wasm-toolchain.global.js");
let toolchain;
const api = self.clangWasmToolchain;
self.onmessage = async ({ data }) => {
  let stage = data.type === "load" ? "load" : "compile";
  try {
    if (data.type === "load") {
      toolchain = await api.createToolchain({
        baseUrl: new URL("./", self.location.href).href,
      });
      self.postMessage({ type: "ready" });
      return;
    }
    if (!toolchain) throw Error("C++ runtime is not ready.");
    const compiled = await toolchain.captureCompilerOutput(() =>
      toolchain.runtime.compileArtifact(data.source, {
        language: "CPP",
        fileName: "main.cpp",
        compileArgs: [
          ...api.CLANG_DRIVER_DEFAULT_ARGS,
          "-std=gnu++17",
          "-Werror=return-type",
          "-ferror-limit",
          "10",
        ],
      }),
    );
    if (compiled.error) {
      const diagnostics = api.compilerDiagnostics(compiled.raw).join("\n");
      throw Error(diagnostics || compiled.error.message);
    }
    stage = "run";
    let sent = false;
    const result = await toolchain.execute(compiled.result, {
      stdin: () => {
        if (sent) return null;
        sent = true;
        return data.stdin || null;
      },
      maxOutputBytes: 80 * 1024,
      maxWasmMemoryBytes: 256 * 1024 * 1024,
    });
    self.postMessage({
      type: "result",
      ok: result.exitCode === 0,
      stdout: result.stdout,
      stderr: result.stderr,
      error:
        result.exitCode === 0
          ? ""
          : "Program exited with code " + result.exitCode,
    });
  } catch (error) {
    self.postMessage({
      type: data.type === "load" ? "load-error" : "result",
      ok: false,
      stage,
      error: (stage === "run" &&
      /unreachable|memory access out of bounds|divide by zero|integer overflow/i.test(
        String(error.message || error),
      )
        ? "C++ runtime trap: " +
          error.message +
          ". Check for undefined behavior (invalid indexing, null pointers, missing returns or division by zero)."
        : stage === "compile" &&
            /cannot use 'try' with exceptions disabled/.test(
              String(error.message || error),
            )
          ? "This browser C++ toolchain does not support exceptions. Use explicit error checking instead.\n" +
            error.message
          : stage === "compile" && error instanceof WebAssembly.RuntimeError
            ? "The browser C++ compiler trapped before your program ran. Retry with a simpler program. " +
              error.message
            : String(error.message || error)
      ).slice(0, 4000),
    });
  }
};
