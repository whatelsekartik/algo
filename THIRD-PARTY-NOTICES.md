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
