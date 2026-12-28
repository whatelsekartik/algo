# Third-party content

## devclub-iitd/Intern-Prep-Series-25 — SDE Intern Prep Series 2025

This repository vendors a snapshot of the public repository
[`devclub-iitd/Intern-Prep-Series-25`](https://github.com/devclub-iitd/Intern-Prep-Series-25),
published by **DevClub, IIT Delhi**, into `public/intern-prep-series-25/`.

- **Pinned revision:** `b43cf4e4b51afc91ce58b867f277264208d9b869` (branch `main`, pinned 2026-12-27)
- **What is included:** the `Daily Resources/` tree (40-day CS-fundamentals
  notes, DSA problem-of-the-day notes and C++/Python solutions, daily quant
  puzzle notes) and the `Interviews/` tree (first-hand internship interview
  write-ups, attributed to their authors).
- **What is excluded:** the upstream `README.md` (its WhatsApp group invite is
  not reproduced) and the upstream `.gitignore`.
- **Modifications:** eleven DSA notes contained a personal phone number in a
  "doubts/issues" footer; those lines were removed. No other text was altered.
- **Attribution:** all content belongs to DevClub, IIT Delhi and the individual
  authors named inside the interview write-ups. Algoground links every page
  back to this notice and shows the source link prominently.

### License status — read before redistributing

The upstream repository is **public but carries no LICENSE file**. It is not,
strictly speaking, open source; under default copyright rules the authors
retain all rights. The content is vendored here because the maintainer of this
repository directed its integration into this project. If you fork, republish
or reuse `public/intern-prep-series-25/`, you do so on your own assessment of
that risk, and we ask that you keep this notice and the in-app attribution
in place and respect any upstream licensing terms should they change.

Note that upstream `main` may contain fixes or additions that post-date the
pinned revision. To re-vendor, diff upstream against this snapshot rather than
copying over it blindly.

## Fechin/reference — Cheat Sheets for Developers (cheatsheets.zip)

This repository vendors the cheat-sheet content of the public repository
[`Fechin/reference`](https://github.com/Fechin/reference), the source of
[cheatsheets.zip](https://cheatsheets.zip/), into `public/cheatsheets/`.

- **Pinned revision:** `2e22f6e56a0bb6c26d526fc08eeb6592374c30e8` (branch `main`, pinned 2026-12-27)
- **What is included:** the 217 cheat sheets from `source/_posts/`, unmodified, and the
  upstream `LICENSE` (GPL-3.0). Titles, categories and tags are mirrored in
  generated `src/app/cheatsheets-data.ts` for indexing.
- **What is excluded:** the rest of the upstream site source (Hexo/nginx/Docker
  tooling, 39 MB of site image assets in `source/assets/`, analytics, themes).
- **Modifications:** none on disk. Hexo layout annotations (`{.row-span-2}` and
  similar) are stripped only at render time by the in-app reader.
- **License:** GPL-3.0. The vendored copies and the in-app reader's display of
  them remain GPL-3.0; keep the LICENSE file and this notice when redistributing.
  Algoground's own source is not a derivative work of the cheat sheets.

## realabbas/big-companies-interview-questions

This repository vendors the public repository
[`realabbas/big-companies-interview-questions`](https://github.com/realabbas/big-companies-interview-questions)
into `public/big-companies-interview-questions/`.

- **Pinned revision:** `c9af2abbab547fa0c66c88ff420fb7371ceeb68b` (branch `master`, pinned 2026-12-27)
- **What is included:** the `companies/` tree (364 company files, ~2,100 curated
  GeeksforGeeks/LeetCode links) and the upstream `LICENSE` (CC0-1.0).
- **What is excluded:** the upstream `README.md` index, `_config.yml`,
  `contributing.md` and `code-of-conduct.md` (repository-maintenance files).
- **Modifications:** none. The in-app listing is rebuilt from file contents;
  question counts are the list items present in each file, not the upstream
  README's (larger, GeeksforGeeks tag-based) counts.
- **License:** CC0-1.0 (public domain dedication). Attribution is kept
  voluntarily: content © realabbas and the underlying authors of linked pages.

## Aceternity UI

- [Background Cubes Grid perspective demo](https://ui.aceternity.com/registry/background-cubes-grid-perspective-demo.json) and its [grid renderer](https://ui.aceternity.com/registry/background-cubes-grid.json). The homepage uses the perspective shaders and pointer ripples, omits the unused isometric renderer, and replaces the example marketing text with the existing Algoground learning workspace. Rendering is bounded and paused when covered or scrolled away.
- [Floating Navbar](https://ui.aceternity.com/components/floating-navbar). The supplied demo and UI component live in `src/components`. The UI component imports the scoped React JSX type for React 19. The homepage passes Algoground links separately. Unlike upstream, the bar stays visible at all times instead of hiding at the top and while scrolling down, which flickered in and out.
- [Pointer Highlight demo](https://ui.aceternity.com/registry/pointer-highlight-demo.json), [3D Marquee demo](https://ui.aceternity.com/registry/3d-marquee-demo.json), [SVG Path Morphing](https://ui.aceternity.com/registry/svg-path-morphing.json) and [Fey Cards](https://ui.aceternity.com/registry/fey-cards.json). The components live under `src/components/ui/` with demos under `src/components/`; the payments page composes all four, and the same components are integrated across the site: 3D marquee and FeyCards showcase sections on the homepage, PointerHighlight on key headings (homepage section heads, concept map, algorithm index, cheat sheets, contest guide), morphing play/pause controls in every lab transport, and demos on the floating-navbar preview page. The SVG Path Morphing demo is separated into `svg-path-morphing-demo.tsx` to match this project's demo layout, its button inherits its foreground colour (`text-current`) because this project does not define shadcn's `--foreground` token and its `dark:` variant follows the in-page theme toggle rather than the always-dark card the icon sits on, and its SVG keeps explicit inline width/height so the `size` prop wins over this project's global 18px `button svg` rule. FeyCards' root is `relative` with a fixed 600px height instead of the full-viewport demo sizing, so its absolutely-positioned headline anchors to its own section when embedded mid-page instead of near the top of the document, and the headline scales below the `lg` breakpoint instead of clipping. Images remain plain `<img>` elements as in the Aceternity source, so no `next/image` remote-pattern configuration is required.

## Reference Library collections (pinned 2026-12-28)

The eight collections below are vendored as read-only pinned snapshots under
`public/<slug>/`, browsed in-app at `#library` (and `#<slug>/…` per file)
through the shared vendored-doc reader. Indexes are generated into
`src/app/collections-data.ts` by `scripts/gen-collections.mjs` — regenerate
after re-vendoring; keep the SHAs below, the generator pins and this file in
sync. No vendored file content is modified; front matter is stripped and
LaTeX is rendered only at display time.

### TheAlgorithms/Python — MIT

- **Upstream:** [`TheAlgorithms/Python`](https://github.com/TheAlgorithms/Python), branch `master`
- **Pinned revision:** `9059f70e80e3be3c987b9e7c20d63f5053b0d440`
- **Included:** 1,680 files — all `.py`, `.md`, `.txt` and `.json` files in the
  upstream algorithm/category trees (including `project_euler/`), plus the
  upstream `LICENSE.md` (MIT), `README.md` and `DIRECTORY.md`.
- **Excluded:** `.github/` templates and workflows, `.devcontainer/`, images
  (`.jpg`/`.png`), and shell/YAML tooling. A few modules reference those
  excluded images or data files at runtime; browsing is unaffected.
- **License:** MIT. Keep the LICENSE.md and this notice when redistributing.

### TheAlgorithms/TypeScript — MIT

- **Upstream:** [`TheAlgorithms/TypeScript`](https://github.com/TheAlgorithms/TypeScript), branch `master`
- **Pinned revision:** `19b4ced86c99815f142d4a46a028f55487b8038a`
- **Included:** 211 files — all `.ts` implementation and test files, top-level
  Markdown (`README.md`, `DIRECTORY.md`, `CONTRIBUTING.md`) and `LICENSE`.
- **Excluded:** `.github/` and formatter/babel configuration files.
- **License:** MIT.

### TheAlgorithms/JavaScript — GPL-3.0 (isolated tree — read this)

- **Upstream:** [`TheAlgorithms/JavaScript`](https://github.com/TheAlgorithms/JavaScript), branch `master`
- **Pinned revision:** `5c39e87a9a31f279c60f830ad74a845e4788a517`
- **Included:** 732 files — all `.js` implementation and test files, top-level
  Markdown and the upstream `LICENSE` (GPL-3.0).
- **Excluded:** `.github/`, `.husky/` and formatter configuration files.
- **License isolation:** unlike the MIT Python/TypeScript trees above, this
  collection is GPL-3.0. It is vendored as a separate, read-only tree under
  `public/ta-javascript/`, served as static text for browsing. It is not
  imported, compiled, linked or merged into Algoground's own source, and no
  Algoground code is a derivative work of it. Do not copy code from this tree
  into Algoground (or into any non-GPL-3.0 work) without accepting GPL-3.0 for
  the result. Redistributing this tree requires keeping its LICENSE and this
  notice, and GPL-3.0 applies to the tree itself.

### TheAlgorithms/website — MIT (source snapshot)

- **Upstream:** [`TheAlgorithms/website`](https://github.com/TheAlgorithms/website), branch `main`
- **Pinned revision:** `2a422fdcdbbb743da6bbaab9e5c343e7456b574d`
- **Included:** 160 files — the frontend source (`components/`, `hooks/`,
  `layouts/`, `lib/`, `pages/`, `styles/`, `scripts/`), locale JSON under
  `public/locales/`, `package.json`/`tsconfig.json`/`next.config.js`, and
  `LICENSE`/`README.md`. This is the source of the-algorithms.com; it is
  browsable here as source and is not built or run as part of Algoground
  (Algoground's `#algorithms` index is its interactive equivalent).
- **Excluded:** `yarn.lock`, `.github/`, `.vscode/`, and binary/brand assets
  in `public/` (flags, logos, og-image). The algorithm catalog data the site
  renders lives upstream in a generated `public/data/` tree produced by
  `scripts/fetch-algorithms.ts` from the GitHub API; it is not in the
  repository and therefore not vendored — the live site is linked upstream.
- **License:** MIT.

### trekhleb/javascript-algorithms — MIT

- **Upstream:** [`trekhleb/javascript-algorithms`](https://github.com/trekhleb/javascript-algorithms), branch `master`
- **Pinned revision:** `85293e3e2b88f4d2ce330d956b139cf628aa1e82`
- **Included:** 518 files — the English `README.md` of each of the 111 topics
  under `src/`, all `.js` sources including Jest `__test__` files, topic
  images under `src/**/images/`, the top-level English `README.md` and
  `LICENSE`.
- **Excluded:** translated READMEs (`README.<locale>.md` and top-level
  translations), repository-maintenance Markdown, and build/lint
  configuration. In-app links to excluded translations simply do not resolve.
- **License:** MIT (© Oleksii Trekhleb). Keep the LICENSE file when
  redistributing.

### cp-algorithms — CC-BY-SA-4.0

- **Upstream:** [`cp-algorithms/cp-algorithms`](https://github.com/cp-algorithms/cp-algorithms), branch `main`
- **Pinned revision:** `1de899be96f85c365e67e221bd9d964524eeb5b5`
- **Included:** 241 files — 170 articles under `src/` (`.md`, unmodified,
  including front matter), their diagram PNGs, standalone `.cpp`/`.py`/`.h`
  files under `src/`, and the upstream `LICENSE` and `README.md`.
- **Excluded:** `test/`, `scripts/`, `preview/`, and site-build assets under
  `src/` (HTML/CSS/JS overrides, favicons).
- **License:** CC-BY-SA-4.0. Credit the cp-algorithms authors, link the
  license (vendored `LICENSE`), and release any edited or adapted version of
  this text under CC-BY-SA-4.0. The vendored copies are verbatim; Algoground's
  own lessons are independent writing, not adaptations of these articles.

### neetcode-gh/leetcode — MIT (solutions only; no problem statements)

- **Upstream:** [`neetcode-gh/leetcode`](https://github.com/neetcode-gh/leetcode), branch `main`
- **Pinned revision:** `709fb846caf9e23538ebbff41f78549b596cb753`
- **Included:** 1,653 files — solution code in `python/`, `javascript/`,
  `java/` and `cpp/` (the four languages Algoground teaches), covering 410
  problems that have at least one vendored solution, plus `README.md`,
  `problemSiteData.json` (upstream `.problemSiteData.json`, renamed only
  because static servers refuse dotfiles; problem number/title/pattern/
  difficulty metadata, no statement text) and `LICENSE`.
- **Excluded:** `articles/` and `hints/` write-ups, solutions in all other
  languages (go, typescript, c, csharp, kotlin, rust, swift, ruby, scala,
  dart, …), and repository tooling. The upstream is ~5,400 files; the full
  tree remains at the link above.
- **License:** MIT for the solutions in this repository. LeetCode problem
  statements are LeetCode's copyrighted material and are **not** reproduced
  here; the in-app index links each problem upstream for its statement.

### doocs/leetcode — CC-BY-SA-4.0 (code-only slice; no problem statements)

- **Upstream:** [`doocs/leetcode`](https://github.com/doocs/leetcode), branch `main`
- **Pinned revision:** `3bac10ed2d7f42c636401c8853812fd519c025c4`
- **Included:** 693 files — `Solution.py`, `Solution.java`, `Solution.cpp`
  and `Solution.js` for problems 1–199 (`solution/0000-0099/` and
  `solution/0100-0199/`; 195 problems have at least one of these four
  languages), the theory articles under `basic/` (13 Markdown files), the
  upstream `LICENSE`, `README.md` and `README_EN.md` indexes.
- **Excluded:** everything else — the remaining problem ranges (200–4154),
  the LCCI/LCOF/LCOF2/LCP/LCS books, all other languages, `images/`,
  `scripts/` and tooling, and — critically — every per-problem `README.md`.
  Those upstream READMEs reproduce LeetCode problem statements (in Chinese
  and English), which the CC-BY-SA license for doocs' own writing does not
  cover; only problem numbers/titles (from directory names) and solution
  code are vendored. Full solutions with statements remain upstream.
- **License:** CC-BY-SA-4.0 for the vendored code and articles. Credit the
  doocs contributors, link the license (vendored `LICENSE`), and release
  adaptations of the vendored material under CC-BY-SA-4.0. Upstream also
  asks those reprinting commercially to contact `@yanglbme`; the vendored
  tree keeps attribution in-app regardless.

## Pattern lab and comparison tools

The exercise inventory was informed by the topic and concept index in [dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions](https://github.com/dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions). The new catalog contains original exercise wording, inputs, results and implementations. Two board exercises reuse Algoground's own existing solvers. The exercises are variants with their own bounds and ordering rules. No external question descriptions, answer code or visualizer assets were imported for this catalog. Each pack family also carries reference problems (names linked to LeetCode) taken from that index in `src/app/studio/packs/references.ts`; statements themselves stay on LeetCode.

- [Algorithm Visualizer](https://github.com/algorithm-visualizer/algorithm-visualizer) and [OpenDSA](https://github.com/soloshun/opendsa) are external comparison resources. Their code is not bundled into the renderer. Selected pack families deep-link Algorithm Visualizer's MIT `algorithms` repository folders (knapsack, N-Queens, sum of subsets, job scheduling, divide-and-conquer); the OpenDSA deployment is a single-page app, so it is linked at its root.
- [Pyodide](https://github.com/pyodide/pyodide) (MPL-2.0) runs locally in the learner's browser: `src/app/pyodide-run.ts` loads a pinned build from the jsDelivr CDN into a Web Worker, so no Pyodide code is bundled into Algoground's build and no learner code reaches a server. If the CDN is unreachable, Python falls back to the Judge0 route below or to a copy-paste starter for the hosted Pyodide console. MPL-2.0 notices are kept here and upstream source remains available from the Pyodide project.
- [Judge0](https://github.com/judge0/judge0) (GPL-3.0) is the optional remote execution service for C++ and Java (Python runs locally via Pyodide). It is deployed separately by the operator and called over HTTP at `/api/execute`; it is not distributed with Algoground. See OPERATIONS.md for the docker-compose quickstart and required gateway controls.
- Algoground continues to use [CodeMirror](https://codemirror.net/), [quickjs-emscripten](https://github.com/justjake/quickjs-emscripten) and [QuickJS](https://bellard.org/quickjs/), plus [acorn](https://github.com/acornjs/acorn) (MIT, JavaScript instrumentation for the own-code tracer at `#trace-your-code`), through its existing dependencies.
- User-facing surface: the `Credits / Open Source` page at `#credits` (menu → Resources; Practice footer `Credits` also links here and carries per-project license notes). It lists, with license pills and links: [Pyodide](https://github.com/pyodide/pyodide) (MPL-2.0 — embedded in-browser Python runtime loaded from CDN in a worker; pinned version in `src/app/pyodide-run.ts`; no Pyodide code bundled into Algoground's build), [Judge0](https://github.com/judge0/judge0) (GPL-3.0 — separate operator-deployed service for C++/Java called over HTTP at `/api/execute` via `JUDGE0_URL`; not distributed with Algoground; self-host quickstart in OPERATIONS.md), [Algorithm Visualizer](https://github.com/algorithm-visualizer/algorithm-visualizer) (MIT — curated per-family links to its algorithms folders, no code bundled) and [OpenDSA](https://github.com/soloshun/opendsa) (MIT — single-page deployment linked at root, no code bundled), plus the dipjul pattern index (MIT — all 28 families covered plus per-family reference problems; prompts/code/tests original). The page also states the borrowing rule: boring infrastructure openly with attribution; the trace schema, five renderers, predict/race/break modes and original exercise wording are Algoground's own.

The notices for pre-existing imported material above remain applicable. Check the individual collections before redistribution.
