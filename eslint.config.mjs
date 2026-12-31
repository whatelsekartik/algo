import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/runtime/**",
    // Vendored Reference Library snapshots are read-only upstream source,
    // browsed as static text — never linted or type-checked as app code.
    "public/ta-python/**",
    "public/ta-typescript/**",
    "public/ta-javascript/**",
    "public/ta-website/**",
    "public/trekhleb/**",
    "public/cp-algorithms/**",
    "public/neetcode/**",
    "public/doocs/**",
  ]),
]);
