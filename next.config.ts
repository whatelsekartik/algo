import type { NextConfig } from "next";
import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from "next/constants";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { NATIVE_RUNTIME } from "./src/app/native-runtime";
import { PYODIDE_VERSION, PYODIDE_INDEX_URL } from "./src/app/python-runtime";

export default function config(phase: string): NextConfig {
  // Publish the pinned runtime as separate, lazy static assets. Works with
  // both npm run build and Next's direct build/dev commands (including Vercel).
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) {
    const source = join(process.cwd(), "node_modules", "pyodide");
    const pkg = JSON.parse(readFileSync(join(source, "package.json"), "utf8"));
    if (pkg.version !== PYODIDE_VERSION) {
      throw Error(
        "Pyodide version mismatch; use npm ci with the committed lockfile.",
      );
    }
    const target = join(process.cwd(), "public", PYODIDE_INDEX_URL);
    mkdirSync(target, { recursive: true });
    for (const name of [
      "pyodide.mjs",
      "pyodide.asm.mjs",
      "pyodide.asm.wasm",
      "python_stdlib.zip",
      "pyodide-lock.json",
    ]) {
      cpSync(join(source, name), join(target, name));
    }
    // Pyodide requires a real module worker; Next/webpack may rewrite a
    // new URL(..., import.meta.url) worker into a classic worker. Emit the
    // exact tested TypeScript as standalone browser modules instead.
    for (const name of ["python.worker", "python-runtime"]) {
      const input = readFileSync(
        join(process.cwd(), "src/app", name + ".ts"),
        "utf8",
      );
      const { outputText } = ts.transpileModule(input, {
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
          rewriteRelativeImportExtensions: true,
        },
      });
      writeFileSync(join(target, "..", name + ".js"), outputText);
    }
    // Serve the compiler toolchains only when the learner selects their language.
    for (const [lang, pkgName] of [
      [2, "clang-wasm"],
      [3, "java-wasm"],
    ] as const) {
      const runtime = NATIVE_RUNTIME[lang];
      const from = join(process.cwd(), "node_modules/@live-codes", pkgName);
      const to = join(process.cwd(), "public", runtime.prefix);
      const version = JSON.parse(
        readFileSync(join(from, "package.json"), "utf8"),
      ).version;
      if (!runtime.prefix.endsWith("/" + version + "/"))
        throw Error("Native runtime version mismatch.");
      mkdirSync(to, { recursive: true });
      for (const name of ["LICENSE", "THIRD-PARTY-NOTICES.md"])
        cpSync(join(from, name), join(to, name));
      if (lang === 2) {
        cpSync(join(from, "assets/bin"), join(to, "bin"), { recursive: true });
        cpSync(
          join(from, "assets/runtime-manifest.v1.json"),
          join(to, "runtime-manifest.v1.json"),
        );
        cpSync(
          join(from, "dist/clang-wasm-toolchain.global.js"),
          join(to, "clang-wasm-toolchain.global.js"),
        );
      } else {
        cpSync(join(from, "dist/teavm"), join(to, "teavm"), {
          recursive: true,
        });
        // Upstream accumulates console output without a bound. Fail at the
        // writer, not after multi-megabyte output crosses the worker boundary.
        let vendor = readFileSync(join(from, "dist/worker-java.js"), "utf8");
        for (const [stream, cap] of [
          ["c", 65536],
          ["i", 16384],
        ] as const) {
          const before = stream + "+=String.fromCharCode(T&65535)";
          if (vendor.split(before).length !== 2)
            throw Error("Review Java output cap patch for new runtime.");
          vendor = vendor.replace(
            before,
            "if(" +
              stream +
              ".length>=" +
              cap +
              ")throw new Error('Output limit exceeded');" +
              before,
          );
        }
        // JavaWasm 0.1.0 hard-codes Main.java. The editor now selects a
        // validated entry class and correct file name (including public types).
        const edits = [
          [
            "let i=o.compile(),p=performance.now()-c",
            'self.__agJavaStage="compile";let i=o.compile(),p=performance.now()-c',
          ],
          [
            "let l=performance.now(),d=o.generateWebAssembly",
            'self.__agJavaStage="generate";let l=performance.now(),d=o.generateWebAssembly',
          ],
          [
            "let{stdout:x,stderr:k,runMs:b,error:v}=await mt(g,r,s)",
            'self.__agJavaStage="run";let{stdout:x,stderr:k,runMs:b,error:v}=await mt(g,r,s)',
          ],
          [
            "return{ok:v==null,compileMs:p",
            'return{ok:v==null,stage:"run",compileMs:p',
          ],
          [
            '{type:"result",ok:!1,error:String',
            '{type:"result",ok:!1,stage:self.__agJavaStage,error:String',
          ],

          [
            'async function pt(t,e,r,s="posix"){',
            'async function pt(t,e,r,s="posix",sourceFile="Main.java"){self.__agJavaStage="compile";',
          ],
          ['o.addSourceFile("Main.java",t)', "o.addSourceFile(sourceFile,t)"],
          [
            't.data.platform||"posix")',
            't.data.platform||"posix",t.data.sourceFile||"Main.java")',
          ],
        ];
        for (const [before, after] of edits) {
          if (vendor.split(before).length !== 2)
            throw Error("Review Java entry-point patch for new runtime.");
          vendor = vendor.replace(before, after);
        }
        writeFileSync(join(to, "worker-java.js"), vendor);
      }
      for (const script of [runtime.script, "asset-fetch.js"])
        cpSync(join(process.cwd(), "src/runtime", script), join(to, script));
    }
    writeFileSync(
      join(target, "NOTICE.txt"),
      "Unmodified Pyodide " +
        PYODIDE_VERSION +
        " (MPL-2.0).\nSource and notices: https://github.com/pyodide/pyodide\nLicense: https://www.mozilla.org/MPL/2.0/\n",
    );
  }
  return {
    allowedDevOrigins: ["*.e2b.app"],
    async headers() {
      return [
        ...[
          NATIVE_RUNTIME[2].prefix + "bin/:file",
          NATIVE_RUNTIME[3].prefix + "teavm/:file",
        ].map((source) => ({
          source,
          headers: [
            {
              key: "Cache-Control",
              value: "public, max-age=31536000, immutable",
            },
          ],
        })),
        {
          source: PYODIDE_INDEX_URL + ":file",
          headers: [
            {
              key: "Cache-Control",
              value: "public, max-age=31536000, immutable",
            },
          ],
        },
      ];
    },
  };
}
