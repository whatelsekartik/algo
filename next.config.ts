import type { NextConfig } from "next";
import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from "next/constants";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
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
