# Third-party content

## Removed before launch — GPL / unlicensed content

The following snapshots were previously vendored and have been **removed
from the commercial bundle** because their licenses are incompatible with
selling Algoground as closed-source software. Do not re-vendor them without
a license change upstream or separate legal review:

- **`devclub-iitd/Intern-Prep-Series-25`** (was `public/intern-prep-series-25/`,
  pinned `b43cf4e4b51afc91ce58b867f277264208d9b869`): the upstream repository
  is public but carries **no LICENSE file**, so default copyright applies and
  there is no permission to redistribute. Removed entirely, including its
  generated indexes. Link upstream instead if needed.
- **`Fechin/reference`** cheat sheets (was `public/cheatsheets/`, pinned
  `2e22f6e56a0bb6c26d526fc08eeb6592374c30e8`): **GPL-3.0**. Removed from the
  bundle; the reader and generated index were deleted with it. cheatsheets.zip
  remains available upstream under GPL-3.0.
- **`TheAlgorithms/JavaScript`** (was `public/ta-javascript/`, pinned
  `5c39e87a9a31f279c60f830ad74a845e4788a517`): **GPL-3.0**, unlike its MIT
  Python/TypeScript siblings. Removed from the bundle rather than kept as an
  isolated tree, so no GPL code ships inside a paid product. The MIT
  Python/TypeScript trees below stay.

## Fechin/reference — Cheat Sheets for Developers (cheatsheets.zip)

Removed before launch — see "Removed before launch" above. The content is
GPL-3.0 upstream at [`Fechin/reference`](https://github.com/Fechin/reference)
(pinned `2e22f6e56a0bb6c26d526fc08eeb6592374c30e8`); it is no longer vendored
or displayed in Algoground.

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

Five collections below are vendored as read-only pinned snapshots under
`public/<slug>/`, browsed in-app at `#library` (and `#<slug>/…` per file)
through the shared vendored-doc reader. Two more (cp-algorithms, doocs) are
**linked upstream** instead of vendored — see their entries. Indexes are
generated into `src/app/collections-data.ts` by `scripts/gen-collections.mjs`
— regenerate after re-vendoring; keep the SHAs below, the generator pins and
this file in sync. No vendored file content is modified; front matter is
stripped and LaTeX is rendered only at display time.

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

### TheAlgorithms/JavaScript — GPL-3.0 (removed)

Removed before launch — see "Removed before launch" above. Upstream:
[`TheAlgorithms/JavaScript`](https://github.com/TheAlgorithms/JavaScript),
previously pinned `5c39e87a9a31f279c60f830ad74a845e4788a517`. GPL-3.0 code does
not ship inside the paid product; use the MIT Python/TypeScript trees above.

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

### cp-algorithms — CC-BY-SA-4.0 (linked upstream, not vendored)

- **Upstream:** [`cp-algorithms/cp-algorithms`](https://github.com/cp-algorithms/cp-algorithms), branch `main`
- **Previously pinned revision:** `1de899be96f85c365e67e221bd9d964524eeb5b5`
- **Status:** linked upstream, not vendored. Algoground shows an attribution
  card at `#cp-algorithms` linking to the upstream articles; no article text
  is reproduced, so no share-alike obligation attaches to Algoground's own
  writing. (The CRT visualiser that was embedded in the vendored article now
  lives standalone at `#crt`.)
- **License (upstream):** CC-BY-SA-4.0. Credit the cp-algorithms authors and
  follow CC-BY-SA-4.0 for anything taken from upstream.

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

### doocs/leetcode — CC-BY-SA-4.0 (linked upstream, not vendored; no problem statements)

- **Upstream:** [`doocs/leetcode`](https://github.com/doocs/leetcode), branch `main`
- **Previously pinned revision:** `3bac10ed2d7f42c636401c8853812fd519c025c4`
- **Status:** linked upstream, not vendored. Algoground shows an attribution
  card at `#doocs` linking to the upstream bank; no solution code or article
  text is reproduced, so CC-BY-SA-4.0 stays upstream. LeetCode problem
  statements are never reproduced anywhere in Algoground.
- **License (upstream):** CC-BY-SA-4.0 for doocs contributors' own writing.
  Upstream also asks those reprinting commercially to contact `@yanglbme`;
  Algoground links with attribution instead of reprinting.

## Pattern lab and comparison tools

The exercise inventory was informed by the topic and concept index in [dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions](https://github.com/dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions). The new catalog contains original exercise wording, inputs, results and implementations. Two board exercises reuse Algoground's own existing solvers. The exercises are variants with their own bounds and ordering rules. No external question descriptions, answer code or visualizer assets were imported for this catalog. Each pack family also carries reference problems (names linked to LeetCode) taken from that index in `src/app/studio/packs/references.ts`; statements themselves stay on LeetCode.

- [Algorithm Visualizer](https://github.com/algorithm-visualizer/algorithm-visualizer) and [OpenDSA](https://github.com/soloshun/opendsa) are external comparison resources. Their code is not bundled into the renderer. Selected pack families deep-link Algorithm Visualizer's MIT `algorithms` repository folders (knapsack, N-Queens, sum of subsets, job scheduling, divide-and-conquer); the OpenDSA deployment is a single-page app, so it is linked at its root.
- [Pyodide](https://github.com/pyodide/pyodide) (MPL-2.0) runs locally in the learner's browser: `src/app/pyodide-run.ts` loads a pinned build from the jsDelivr CDN into a Web Worker, so no Pyodide code is bundled into Algoground's build and no learner code reaches a server. If the CDN is unreachable, Python falls back to the Judge0 route below or to a copy-paste starter for the hosted Pyodide console. MPL-2.0 notices are kept here and upstream source remains available from the Pyodide project.
- [Judge0](https://github.com/judge0/judge0) (GPL-3.0) is the optional remote execution service for C++ and Java (Python runs locally via Pyodide). It is deployed separately by the operator and called over HTTP at `/api/execute`; it is not distributed with Algoground. See OPERATIONS.md for the docker-compose quickstart and required gateway controls.
- Algoground continues to use [CodeMirror](https://codemirror.net/), [quickjs-emscripten](https://github.com/justjake/quickjs-emscripten) and [QuickJS](https://bellard.org/quickjs/), plus [acorn](https://github.com/acornjs/acorn) (MIT, JavaScript instrumentation for the own-code tracer at `#trace-your-code`), through its existing dependencies.
- User-facing surface: the `Credits / Open Source` page at `#credits` (menu → Resources; Practice footer `Credits` also links here and carries per-project license notes). It lists, with license pills and links: [Pyodide](https://github.com/pyodide/pyodide) (MPL-2.0 — embedded in-browser Python runtime loaded from CDN in a worker; pinned version in `src/app/pyodide-run.ts`; no Pyodide code bundled into Algoground's build), [Judge0](https://github.com/judge0/judge0) (GPL-3.0 — separate operator-deployed service for C++/Java called over HTTP at `/api/execute` via `JUDGE0_URL`; not distributed with Algoground; self-host quickstart in OPERATIONS.md), [Algorithm Visualizer](https://github.com/algorithm-visualizer/algorithm-visualizer) (MIT — curated per-family links to its algorithms folders, no code bundled) and [OpenDSA](https://github.com/soloshun/opendsa) (MIT — single-page deployment linked at root, no code bundled), plus the dipjul pattern index (MIT — all 28 families covered plus per-family reference problems; prompts/code/tests original). The page also states the borrowing rule: boring infrastructure openly with attribution; the trace schema, five renderers, predict/race/break modes and original exercise wording are Algoground's own.

The notices for pre-existing imported material above remain applicable. Check the individual collections before redistribution.
