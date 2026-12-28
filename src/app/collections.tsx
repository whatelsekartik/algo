"use client";
import { useMemo, useState } from "react";
import { ArrowUpRight, FileCode, FileText, Search } from "lucide-react";
import { ReadingBanner } from "./reading";
import { VendoredDocView, baseOf, type Collection } from "./vendor-md";
import {
  collectionFiles,
  collectionPins,
  neetcodeProblems,
  trekhlebTopics,
  type LangSolutions,
} from "./collections-data.ts";

export const collectionSlugs = [
  "ta-python",
  "ta-typescript",
  "ta-website",
  "trekhleb",
  "cp-algorithms",
  "neetcode",
  "doocs",
] as const;

type Meta = {
  slug: string;
  name: string;
  org: string;
  upstream: string;
  branch: string;
  license: string;
  licenseClass: string;
  kind: "files" | "trekhleb" | "external" | "neetcode";
  blurb: string;
  note?: string;
  stat: string;
};

const META: Meta[] = [
  {
    slug: "ta-python",
    name: "TheAlgorithms · Python",
    org: "TheAlgorithms",
    upstream: "https://github.com/TheAlgorithms/Python",
    branch: "master",
    license: "MIT",
    licenseClass: "mit",
    kind: "files",
    blurb:
      "The largest community algorithm library in Python — sorts, graphs, DP, strings, maths, ciphers and more, each file with doctests.",
    stat: `${collectionFiles["ta-python"].length} files`,
  },
  {
    slug: "ta-typescript",
    name: "TheAlgorithms · TypeScript",
    org: "TheAlgorithms",
    upstream: "https://github.com/TheAlgorithms/TypeScript",
    branch: "master",
    license: "MIT",
    licenseClass: "mit",
    kind: "files",
    blurb:
      "The same community library in TypeScript, with Jest tests beside most implementations.",
    stat: `${collectionFiles["ta-typescript"].length} files`,
  },
  {
    slug: "ta-website",
    name: "TheAlgorithms · Website source",
    org: "TheAlgorithms",
    upstream: "https://github.com/TheAlgorithms/website",
    branch: "main",
    license: "MIT",
    licenseClass: "mit",
    kind: "files",
    blurb:
      "Source of the-algorithms.com, the upstream Next.js frontend that browses the library across languages. Browsable here as source; the live site is upstream. Algoground's own #algorithms index is the interactive equivalent.",
    stat: `${collectionFiles["ta-website"].length} files`,
  },
  {
    slug: "trekhleb",
    name: "JavaScript Algorithms (trekhleb)",
    org: "Oleksii Trekhleb",
    upstream: "https://github.com/trekhleb/javascript-algorithms",
    branch: "master",
    license: "MIT",
    licenseClass: "mit",
    kind: "trekhleb",
    blurb:
      "Interview-focused JavaScript data structures and algorithms — each topic pairs a plain-English README (complexity, diagrams, further reading) with tested code.",
    stat: `${trekhlebTopics.length} topics with READMEs`,
  },
  {
    slug: "cp-algorithms",
    name: "cp-algorithms",
    org: "cp-algorithms contributors (e-maxx heritage)",
    upstream: "https://github.com/cp-algorithms/cp-algorithms",
    branch: "main",
    license: "CC-BY-SA-4.0 (upstream)",
    licenseClass: "sa",
    kind: "external",
    blurb:
      "Deep competitive-programming articles: binary exponentiation, NTT/FFT, segment trees, suffix structures, graph theory and more. Linked, not vendored: the text stays upstream under CC-BY-SA-4.0 so no share-alike obligation attaches to Algoground's own lessons.",
    note: "CC-BY-SA-4.0: read the articles at cp-algorithms.com / the upstream repository. Algoground links there with attribution; nothing is reproduced.",
    stat: "170 articles upstream",
  },
  {
    slug: "neetcode",
    name: "NeetCode solutions",
    org: "neetcode-gh",
    upstream: "https://github.com/neetcode-gh/leetcode",
    branch: "main",
    license: "MIT (solutions)",
    licenseClass: "mit",
    kind: "neetcode",
    blurb:
      "Community LeetCode solutions in Python, JavaScript, Java and C++, indexed by problem number, pattern and difficulty (NeetCode 150 / Blind 75 flags kept). Problem statements are LeetCode's and are not reproduced — the MIT license here covers these solutions, not the prompts.",
    note: "Only solution code is vendored. LeetCode problem statements are not ours to redistribute; each entry links to the upstream problem page for the statement.",
    stat: `${neetcodeProblems.length} problems · 4 languages`,
  },
  {
    slug: "doocs",
    name: "doocs · LeetCode solutions (slice)",
    org: "doocs contributors",
    upstream: "https://github.com/doocs/leetcode",
    branch: "main",
    license: "CC-BY-SA-4.0 (upstream)",
    licenseClass: "sa",
    kind: "external",
    blurb:
      "The doocs multi-language LeetCode bank (Python/Java/C++/JavaScript and more, ~3,000 solutions). Linked, not vendored: CC-BY-SA-4.0 stays upstream along with the LeetCode statements we never reproduce.",
    note: "Read solutions at the upstream repository. Algoground links there with attribution; solution code is not redistributed.",
    stat: "~3,000 problems upstream",
  },
];

const metaOf = (slug: string) => META.find((m) => m.slug === slug)!;

function collectionOf(slug: string): Collection {
  const m = metaOf(slug);
  return {
    name: m.name,
    route: slug,
    base: `/${slug}/`,
    sha: collectionPins[slug],
    pinned: "2026-12-28",
    org: m.org,
    license: `${m.license} — see LICENSE in the vendored tree and THIRD-PARTY-NOTICES.md`,
    branch: m.branch,
    upstream: m.upstream,
    files: collectionFiles[slug],
  };
}

const docHref = (slug: string, p: string) =>
  `#${slug}/${encodeURIComponent(p)}`;
const LANGS: [keyof LangSolutions, string][] = [
  ["python", "Python"],
  ["javascript", "JavaScript"],
  ["java", "Java"],
  ["cpp", "C++"],
];
const isMd = (p: string) => /\.(md|markdown)$/i.test(p);

function LicensePill({ m }: { m: Meta }) {
  return <span className={"license-pill " + m.licenseClass}>{m.license}</span>;
}

function LangLinks({ slug, solutions }: { slug: string; solutions: LangSolutions }) {
  return (
    <span className="lang-pills">
      {LANGS.filter(([k]) => solutions[k]).map(([k, label]) => (
        <a key={k} href={docHref(slug, solutions[k]!)} title={solutions[k]}>
          {label}
        </a>
      ))}
    </span>
  );
}

function Filter({
  q,
  setQ,
  placeholder,
  children,
}: {
  q: string;
  setQ: (v: string) => void;
  placeholder: string;
  children?: React.ReactNode;
}) {
  return (
    <label className="vendor-filter">
      <Search size={16} aria-hidden="true" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {children}
    </label>
  );
}

function LandingLinks({ slug }: { slug: string }) {
  const files = collectionFiles[slug];
  const picks = ["README.md", "README_EN.md", "DIRECTORY.md", "LICENSE", "LICENSE.md"].filter(
    (f) => files.includes(f),
  );
  if (!picks.length) return null;
  return (
    <p className="help">
      Start with{" "}
      {picks.map((f, i) => (
        <span key={f}>
          {i > 0 && " · "}
          <a href={docHref(slug, f)}>{f}</a>
        </span>
      ))}
      .
    </p>
  );
}

function FilesIndex({ meta }: { meta: Meta }) {
  const files = collectionFiles[meta.slug];
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const cats = useMemo(() => {
    const s = new Set<string>();
    for (const f of files) s.add(f.includes("/") ? f.split("/")[0] : "(root)");
    return ["All", ...[...s].sort()];
  }, [files]);
  const needle = q.trim().toLowerCase();
  const shown = useMemo(
    () =>
      files.filter((f) => {
        const c = f.includes("/") ? f.split("/")[0] : "(root)";
        if (cat !== "All" && c !== cat) return false;
        return !needle || f.toLowerCase().includes(needle);
      }),
    [files, cat, needle],
  );
  return (
    <>
      <Filter q={q} setQ={setQ} placeholder={`Search ${files.length} files — e.g. “dijkstra”, “sort”, “tree”…`}>
        <select
          aria-label="Filter by folder"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
        >
          {cats.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <small>
          {shown.length} of {files.length}
        </small>
      </Filter>
      <LandingLinks slug={meta.slug} />
      <ul className="prep-file-list">
        {shown.slice(0, 600).map((f) => (
          <li key={f}>
            <a href={docHref(meta.slug, f)}>
              {isMd(f) ? <FileText size={13} /> : <FileCode size={13} />}
              {baseOf(f)}
              <small>{f.includes("/") ? f.split("/").slice(0, -1).join("/") : ""}</small>
            </a>
          </li>
        ))}
      </ul>
      {shown.length > 600 && (
        <p className="help">Showing the first 600 matches — narrow the folder or search.</p>
      )}
      {!shown.length && <p>No files match “{q.trim()}”.</p>}
    </>
  );
}

function TrekhlebIndex({ meta }: { meta: Meta }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = trekhlebTopics.filter(
    (t) =>
      !needle ||
      (t.title + " " + t.dir + " " + t.area).toLowerCase().includes(needle),
  );
  return (
    <>
      <Filter q={q} setQ={setQ} placeholder="Search topics — e.g. “avl”, “dijkstra”, “hash”…">
        <small>
          {shown.length} of {trekhlebTopics.length}
        </small>
      </Filter>
      <ol className="prep-days">
        {shown.map((t) => (
          <li key={t.dir}>
            <a href={docHref(meta.slug, t.readme)}>
              <span className="prep-day">{t.area.split(" / ").pop()}</span>
              <span>{t.title}</span>
            </a>
            {(t.code.length > 0 || t.tests.length > 0) && (
              <span className="lib-row-links">
                {t.code.map((c) => (
                  <a key={c} href={docHref(meta.slug, c)}>
                    {baseOf(c)}
                  </a>
                ))}
                {t.tests.map((c) => (
                  <a key={c} href={docHref(meta.slug, c)}>
                    {baseOf(c)}
                  </a>
                ))}
              </span>
            )}
          </li>
        ))}
      </ol>
      {!shown.length && <p>No topics match “{q.trim()}”.</p>}
    </>
  );
}

function NeetcodeIndex({ meta }: { meta: Meta }) {
  const [q, setQ] = useState("");
  const [pattern, setPattern] = useState("All");
  const patterns = useMemo(
    () => ["All", ...[...new Set(neetcodeProblems.map((p) => p.pattern))].sort()],
    [],
  );
  const needle = q.trim().toLowerCase();
  const shown = neetcodeProblems.filter((p) => {
    if (pattern !== "All" && p.pattern !== pattern) return false;
    return (
      !needle ||
      (p.code + " " + p.title + " " + p.pattern).toLowerCase().includes(needle)
    );
  });
  return (
    <>
      <Filter q={q} setQ={setQ} placeholder="Search by number or title — e.g. “0217”, “two sum”, “anagram”…">
        <select
          aria-label="Filter by pattern"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
        >
          {patterns.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <small>
          {shown.length} of {neetcodeProblems.length}
        </small>
      </Filter>
      <LandingLinks slug={meta.slug} />
      <div className="prep-specials">
        {shown.map((p) => (
          <div className="prep-row" key={p.code}>
            <span className="grow">
              <strong>{p.code.slice(0, 4)}</strong> {p.title}{" "}
              <small>
                {p.pattern} · {p.difficulty}
                {p.neetcode150 ? " · NeetCode 150" : ""}
                {p.blind75 ? " · Blind 75" : ""}
              </small>{" "}
              {p.link && (
                <a
                  href={`https://leetcode.com/problems/${p.link}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  problem <ArrowUpRight size={11} aria-hidden="true" />
                </a>
              )}
            </span>
            <LangLinks slug={meta.slug} solutions={p.solutions} />
          </div>
        ))}
        {!shown.length && <p>No problems match.</p>}
      </div>
    </>
  );
}

function ExternalCard({ meta }: { meta: Meta }) {
  return (
    <div className="graph-intro">
      <div>
        <small>LINKED UPSTREAM · {meta.license.toUpperCase()}</small>
        <p>{meta.blurb}</p>
        {meta.note && <p>{meta.note}</p>}
        <p>
          Attribution: {meta.org}. Content belongs to its authors; see
          THIRD-PARTY-NOTICES.md.
        </p>
      </div>
      <a
        className="secondary"
        href={meta.upstream}
        target="_blank"
        rel="noreferrer noopener"
      >
        Read upstream <ArrowUpRight size={15} />
      </a>
    </div>
  );
}

function CollectionIndex({ meta }: { meta: Meta }) {
  return (
    <div className="workspace prep-page">
      <div className="crumb">
        <a href="#library">Reference Library</a> / {meta.name}
      </div>
      <ReadingBanner kind={meta.slug} title={meta.name} />
      <div className="graph-intro">
        <div>
          <small>
            {collectionPins[meta.slug]
              ? `SNAPSHOT · 28 DEC 2026 · ${collectionPins[meta.slug].slice(0, 10)} · `
              : "LINKED UPSTREAM · "}
            {meta.license.toUpperCase()}
          </small>
          <p>{meta.blurb}</p>
          {meta.note && <p>{meta.note}</p>}
        </div>
        <a
          className="secondary"
          href={meta.upstream}
          target="_blank"
          rel="noreferrer noopener"
        >
          Upstream repository <ArrowUpRight size={15} />
        </a>
      </div>
      {meta.kind === "files" && <FilesIndex meta={meta} />}
      {meta.kind === "trekhleb" && <TrekhlebIndex meta={meta} />}
      {meta.kind === "neetcode" && <NeetcodeIndex meta={meta} />}
      {meta.kind === "external" && <ExternalCard meta={meta} />}
      <p className="help">
        {collectionPins[meta.slug] ? (
          <>
            Vendored from {meta.org} at pinned revision{" "}
            <code>{collectionPins[meta.slug].slice(0, 10)}</code> · {meta.license}.
          </>
        ) : (
          <>Linked upstream from {meta.org} · {meta.license}.</>
        )}
        Content belongs to its authors; see THIRD-PARTY-NOTICES.md for what is
        included, excluded and why. Regenerate indexes with{" "}
        <code>scripts/gen-collections.mjs</code>.
      </p>
    </div>
  );
}

function LibraryIndex() {
  return (
    <div className="workspace prep-page">
      <div className="crumb">Reference Library</div>
      <ReadingBanner kind="library" title="Reference Library" />
      <div className="graph-intro">
        <div>
          <small>5 VENDORED COLLECTIONS + 2 LINKED LIBRARIES · PINNED 28 DEC 2026</small>
          <p>
            Five upstream libraries are vendored directly into this workspace —
            read-only pinned snapshots under <code>public/</code>, each with
            its own LICENSE, browsable in-app and regenerable with{" "}
            <code>scripts/gen-collections.mjs</code>. Two more libraries are
            linked upstream instead of vendored, so their licenses never touch
            Algoground&rsquo;s own code: cp-algorithms and doocs are CC-BY-SA-4.0
            upstream (credit + share-alike stay there). MIT trees are free to
            reuse with attribution. LeetCode problem statements are never
            reproduced — solution collections link to the problem upstream
            instead.
          </p>
        </div>
      </div>
      <ul className="prep-grid library-grid">
        {META.map((m) => (
          <li key={m.slug}>
            <a href={"#" + m.slug}>
              <span>
                {m.name} <LicensePill m={m} />
              </span>
              <small>{m.blurb}</small>
              <small>
                {m.org} · {m.stat} · pinned {collectionPins[m.slug].slice(0, 7)}
              </small>
            </a>
          </li>
        ))}
      </ul>
      <p className="help">
        Provenance, pinned revisions, inclusions/exclusions and license
        obligations for every collection: THIRD-PARTY-NOTICES.md. Community
        collections are historical — counts and difficulty labels reflect
        upstream at the pinned revision, not current hiring.
      </p>
    </div>
  );
}

export default function Collections({
  route,
  doc,
}: {
  route: string;
  doc: string | null;
}) {
  if (route === "library") return <LibraryIndex />;
  if (!collectionSlugs.includes(route as (typeof collectionSlugs)[number]))
    return <LibraryIndex />;
  if (doc)
    return (
      <VendoredDocView
        key={route + doc}
        collection={collectionOf(route)}
        path={doc}
      />
    );
  return <CollectionIndex meta={metaOf(route)} />;
}
