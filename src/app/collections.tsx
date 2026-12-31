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
import { pinLabel, pinOf, pinStatus } from "./library-model.ts";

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

/** Learner-facing guidance shown before any provenance detail. */
const LEARNING: Record<
  string,
  { start: string; level: string; pairing: string }
> = {
  "ta-python": {
    start: "DIRECTORY.md, then a topic folder such as searches/",
    level: "Beginner to intermediate",
    pairing: "Pair files with the matching #algorithms visualizations.",
  },
  "ta-typescript": {
    start: "The algorithm folder for the topic you just visualized",
    level: "Beginner to intermediate",
    pairing: "Compare the same algorithm with the Python collection.",
  },
  "ta-website": {
    start: "Skip the source — use Algoground's Algorithm index instead",
    level: "Reference",
    pairing: "Included for learners curious how the upstream site is built.",
  },
  trekhleb: {
    start: "Any topic README — each one teaches before it shows code",
    level: "Beginner to intermediate",
    pairing: "README complexity notes connect to Visual Lab companions.",
  },
  "cp-algorithms": {
    start: "Algebra or data-structures articles for your next contest topic",
    level: "Intermediate to advanced",
    pairing: "Read upstream, then test the idea in the Contest ladder.",
  },
  neetcode: {
    start: "A problem you have already attempted in Practice",
    level: "Beginner to advanced",
    pairing: "Compare your solution language-by-language after solving.",
  },
  doocs: {
    start: "Upstream problem index for contests beyond the 150",
    level: "Intermediate to advanced",
    pairing: "Use after NeetCode solutions feel too familiar.",
  },
};

function SourcePanel({ meta }: { meta: Meta }) {
  const pin = pinStatus(collectionPins, meta.slug, 10);
  return (
    <details className="sourcePanel">
      <summary>Source, license and provenance</summary>
      <dl>
        <div>
          <dt>Upstream</dt>
          <dd>
            <a href={meta.upstream} target="_blank" rel="noreferrer noopener">
              {meta.upstream}
            </a>
          </dd>
        </div>
        <div>
          <dt>Maintainer</dt>
          <dd>{meta.org}</dd>
        </div>
        <div>
          <dt>Availability</dt>
          <dd>
            {pin.kind === "vendored"
              ? `Vendored snapshot pinned at revision ${pin.short} (28 Dec 2026). Files are read-only copies under public/.`
              : "Linked upstream only — nothing from this collection is vendored, so its license obligations stay with the upstream project."}
          </dd>
        </div>
        <div>
          <dt>License</dt>
          <dd>{meta.license}</dd>
        </div>
        <div>
          <dt>Default branch</dt>
          <dd>{meta.branch}</dd>
        </div>
      </dl>
      <p className="help">
        Content belongs to its authors. See THIRD-PARTY-NOTICES.md for what is
        included, excluded and why. Regenerate indexes with{" "}
        <code>scripts/gen-collections.mjs</code>.
      </p>
    </details>
  );
}

function collectionOf(slug: string): Collection {
  const m = metaOf(slug);
  return {
    name: m.name,
    route: slug,
    base: `/${slug}/`,
    sha: pinOf(collectionPins, slug),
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
  const pin = pinStatus(collectionPins, meta.slug, 10);
  return (
    <div className="workspace prep-page">
      <div className="crumb">
        <a href="#library">Reference Library</a> / {meta.name}
      </div>
      <ReadingBanner kind={meta.slug} title={meta.name} />
      <div className="graph-intro">
        <div>
          <small>
            {pin.kind === "vendored"
              ? `SNAPSHOT · 28 DEC 2026 · ${pin.short} · `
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
      {LEARNING[meta.slug] && (
        <div className="learnGuide panel">
          <div>
            <small>WHERE TO START</small>
            <p>{LEARNING[meta.slug].start}</p>
          </div>
          <div>
            <small>LEVEL</small>
            <p>{LEARNING[meta.slug].level}</p>
          </div>
          <div>
            <small>PAIR WITH</small>
            <p>{LEARNING[meta.slug].pairing}</p>
          </div>
        </div>
      )}
      {meta.kind === "files" && <FilesIndex meta={meta} />}
      {meta.kind === "trekhleb" && <TrekhlebIndex meta={meta} />}
      {meta.kind === "neetcode" && <NeetcodeIndex meta={meta} />}
      {meta.kind === "external" && <ExternalCard meta={meta} />}
      <SourcePanel meta={meta} />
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
          <small>READ · COMPARE · GO DEEPER</small>
          <p>
            Seven established open-source collections, read inside Algoground
            where licensing allows. Start with the collection that matches
            where you are: trekhleb&rsquo;s topic READMEs teach before they
            show code, TheAlgorithms trees reward browsing by topic, and
            cp-algorithms goes deepest for contests. Each collection page
            tells you where to start, who it suits, and which Algoground
            resources to pair it with — provenance and licenses live in the
            source panel on every page.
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
              {LEARNING[m.slug] && (
                <small>
                  Start: {LEARNING[m.slug].start} · {LEARNING[m.slug].level}
                </small>
              )}
              <small>
                {m.org} · {m.stat} · {pinLabel(collectionPins, m.slug)}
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
