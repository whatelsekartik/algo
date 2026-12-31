"use client";
import { ReadingBanner, ReaderTools, CopyBlock } from "./reading";
/**
 * Shared machinery for vendored, read-only third-party document collections
 * (Intern-Prep-Series-25, Cheatsheets, Big-Companies Interview Questions, and
 * the Reference Library collections configured in collections.tsx).
 * Each collection is a directory under `public/` with its own license and
 * pinned upstream revision — see THIRD-PARTY-NOTICES.md. Math in vendored
 * articles (cp-algorithms) renders through KaTeX.
 */
import { useEffect, useState, type ReactNode } from "react";
import ReactMarkdown, {type Components} from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { ArrowUpRight, FileCode, FileText } from "lucide-react";

export type Collection = {
  name: string;
  route: string;
  base: string;
  /** Pinned upstream revision; undefined for collections linked upstream. */
  sha?: string;
  pinned: string;
  org: string;
  license: string;
  branch: string;
  upstream: string;
  files: string[];
};

export const dirOf = (p: string) => p.split("/").slice(0, -1).join("/");
export const baseOf = (p: string) => p.split("/").pop() ?? p;
export const extOf = (p: string) => {
  const m = /\.([a-z0-9]+)$/i.exec(p);
  return m ? m[1].toUpperCase() : "FILE";
};
export const assetUrl = (base: string, p: string) =>
  base + p.split("/").map(encodeURIComponent).join("/");
export const upstreamBlob = (c: Collection, p: string) => {
  const revision = c.sha?.trim() ? c.sha : c.branch;
  return `${c.upstream}/blob/${revision}/${p.split("/").map(encodeURIComponent).join("/")}`;
};

/** Normalise a relative path against the directory of the document referencing it. */
function normalize(fromDir: string, rel: string): string {
  const out: string[] = [];
  for (const part of (fromDir ? fromDir.split("/") : []).concat(
    rel.split("/"),
  )) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return out.join("/");
}

/** Hexo cheat-sheet layout annotations (`{.row-span-2}`, `{.icon-list}`) are render-time noise; strip them. */
export const stripHexoAttrs = (text: string) =>
  text
    .replace(/^\s*\{[.#][^\n{}]*\}\s*$/gm, "")
    .replace(/^(#{1,6}\s[^\n{}]*?)\s+\{[.#][^\n{}]*\}\s*$/gm, "$1");

/**
 * Render-time normalisation for vendored TeX/code (files on disk stay verbatim):
 * cp-algorithms writes multi-line `$$ … $$` display math (micromark splits it
 * at newlines, leaking literal `$$`), `\begin{align}` (KaTeX display-only),
 * `\text{snake_case}` (bare `_` is a parse error), and Pandoc-style fences
 * like ``` ```{.cpp file=x} ```. Collapse display-math blocks to one line
 * outside code fences, map display-only environments to KaTeX equivalents,
 * escape `_` inside `\text{…}`, and rewrite the fence info strings.
 */
export const normalizeVendoredMath = (text: string) => {
  const unfenced = text.replace(
    /^[ \t]{0,3}```\{\.?([A-Za-z0-9+-]+)[^}]*\}/gm,
    "```$1",
  );
  const lines = unfenced.split("\n");
  const out: string[] = [];
  let buf: string | null = null;
  let fence = false;
  for (const line of lines) {
    if (/^[ \t]{0,3}```/.test(line)) {
      fence = !fence;
      if (buf !== null) {
        out.push(buf.replace(/\s+/g, " "));
        buf = null;
      }
      out.push(line);
      continue;
    }
    if (fence) {
      out.push(line);
      continue;
    }
    if (buf !== null) {
      buf += " " + line.trim();
      if (line.includes("$$")) {
        out.push(buf.replace(/\s+/g, " "));
        buf = null;
      }
      continue;
    }
    const first = line.indexOf("$$");
    if (first !== -1 && line.indexOf("$$", first + 2) === -1) {
      buf = line;
      continue;
    }
    out.push(line);
  }
  if (buf !== null) out.push(buf.replace(/\s+/g, " "));
  return out
    .join("\n")
    .replace(/\\begin\{align\*?\}/g, "\\begin{aligned}")
    .replace(/\\end\{align\*?\}/g, "\\end{aligned}")
    .replace(/\\begin\{eqnarray\*?\}/g, "\\begin{aligned}")
    .replace(/\\end\{eqnarray\*?\}/g, "\\end{aligned}")
    .replace(/\\begin\{gather\*?\}/g, "\\begin{gathered}")
    .replace(/\\end\{gather\*?\}/g, "\\end{gathered}")
    .replace(/\\text\{([^{}]*)\}/g, (_m, inner: string) =>
      "\\text{" + inner.replace(/_/g, "\\_") + "}",
    );
};

export type Rewritten = {
  url: string;
  kind: "doc" | "index" | "external" | "dead";
};

/** Rewrite a link found in vendored markdown to an in-app route, or the upstream repository. */
export function rewriteHref(
  c: Collection,
  files: Set<string>,
  fromPath: string,
  href: string | undefined,
): Rewritten {
  if (!href) return { url: "", kind: "dead" };
  const upstreamMatch = href.match(
    /^https?:\/\/github\.com\/[^/]+\/[^/]+\/(?:blob|tree)\/(?:main|master)\/(.+)$/i,
  );
  let rest = href;
  if (
    upstreamMatch &&
    new RegExp(
      `^${c.upstream.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/(?:blob|tree)/(?:main|master)/`,
      "i",
    ).test(href)
  ) {
    try {
      rest = decodeURIComponent(upstreamMatch[1]);
    } catch {
      rest = upstreamMatch[1];
    }
  } else if (/^https?:\/\//i.test(href)) {
    return { url: href, kind: "external" };
  }
  if (rest.startsWith("#")) return { url: rest, kind: "dead" };
  let resolved: string;
  if (upstreamMatch && !/^https?:\/\//i.test(rest)) {
    // Absolute path from the repository root.
    resolved = rest.split("#")[0].split("?")[0].replace(/^\.\//, "");
  } else {
    const target = rest.split("#")[0].split("?")[0];
    if (!target) return { url: href, kind: "dead" };
    resolved = normalize(dirOf(fromPath), target);
  }
  if (!resolved) return { url: href, kind: "dead" };
  if (files.has(resolved))
    return { url: `#${c.route}/${encodeURIComponent(resolved)}`, kind: "doc" };
  const prefix = resolved + "/";
  for (const p of files)
    if (p.startsWith(prefix)) return { url: `#${c.route}`, kind: "index" };
  return { url: upstreamBlob(c, resolved), kind: "external" };
}

export function Markdown({
  collection,
  files,
  path,
  text,
  overrides,
}: {
  collection: Collection;
  files: Set<string>;
  path: string;
  text: string;
  overrides?:Components;
}) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={{
        pre: ({ children }) => <CopyBlock>{children}</CopyBlock>,
        a: ({ href, children }) => {
          const t = rewriteHref(collection, files, path, href);
          if (t.kind === "doc") return <a href={t.url}>{children}</a>;
          if (t.kind === "index")
            return <a href={`#${collection.route}`}>{children}</a>;
          if (t.kind === "external")
            return (
              <a href={t.url} target="_blank" rel="noreferrer noopener">
                {children} <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            );
          return <span className="prep-dead-link">{children}</span>;
        },
        img: ({ src, alt }) => {
          const s = typeof src === "string" ? src : "";
          // Only already-public https images render; anything else is dropped.
          if (/^https:\/\//i.test(s))
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                referrerPolicy="no-referrer"
                loading="lazy"
                src={s}
                alt={alt ?? ""}
              />
            );
          const resolved = normalize(
            dirOf(path),
            s.split("#")[0].split("?")[0],
          );
          return files.has(resolved) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={assetUrl(collection.base, resolved)} alt={alt ?? ""} />
          ) : (
            <span className="prep-img-missing">
              [image unavailable: {alt || s}]
            </span>
          );
        },
        ...overrides,
      }}
    >
      {overrides ? text : normalizeVendoredMath(stripHexoAttrs(text))}
    </ReactMarkdown>
  );
}

export function useVendoredDoc(collection: Collection, path: string) {
  const files = new Set(collection.files);
  const [state, setState] = useState<{
    status: "loading" | "done" | "error";
    text: string;
  }>(() => ({
    status: files.has(path) ? "loading" : "error",
    text: "",
  }));
  useEffect(() => {
    if (!collection.files.includes(path)) return;
    const ctrl = new AbortController();
    fetch(assetUrl(collection.base, path), { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      })
      .then((text) => setState({ status: "done", text }))
      .catch(() => {
        if (!ctrl.signal.aborted) setState({ status: "error", text: "" });
      });
    return () => ctrl.abort();
  }, [path, collection]);
  return { state, known: files.has(path) };
}

const MD_RE = /\.(md|markdown)$/i;

export function VendoredDocView({
  collection,
  path,
  children,
}: {
  collection: Collection;
  path: string;
  children?: ReactNode;
}) {
  const files = new Set(collection.files);
  const { state } = useVendoredDoc(collection, path);
  const markdown = MD_RE.test(path);
  const title = (
    state.text.match(/^---\r?\n[\s\S]*?^title:\s*(.+)$/m)?.[1] ??
    baseOf(path)
      .replace(/\.[^.]+$/, "")
      .replaceAll("-", " ")
  ).replace(/^["']|["']$/g, "");
  const body = state.text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");

  return (
    <div className="workspace prep-page">
      <div className="crumb">
        <a href={`#${collection.route}`}>{collection.name}</a> / {baseOf(path)}
      </div>
      <ReadingBanner
        kind={collection.route}
        title={title}
        path={path}
        text={body}
      />
      <div className="prep-doc-bar">
        <small>Snapshot · {collection.pinned}</small>
        <span className="prep-pill">
          {markdown ? (
            <FileText size={12} aria-hidden="true" />
          ) : (
            <FileCode size={12} aria-hidden="true" />
          )}
          {extOf(path)}
        </span>
        <span className="prep-path">{path}</span>
        <a
          className="prep-upstream"
          href={upstreamBlob(collection, path)}
          target="_blank"
          rel="noreferrer noopener"
        >
          Upstream on GitHub <ArrowUpRight size={12} aria-hidden="true" />
        </a>
      </div>
      {state.status === "loading" && <p>Loading {baseOf(path)}…</p>}
      {state.status === "error" && (
        <div className="panel prep-error">
          <h2>This file is not in the vendored snapshot</h2>
          <p>
            <code>{path}</code> does not exist at the pinned revision, or the
            snapshot changed.{" "}
            <a
              href={upstreamBlob(collection, path)}
              target="_blank"
              rel="noreferrer noopener"
            >
              View upstream <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </p>
          <a className="primary" href={`#${collection.route}`}>
            Back to {collection.name}
          </a>
        </div>
      )}
      {state.status === "done" && <ReaderTools text={body} />}
      {state.status === "done" &&
        (markdown ? (
          <article className="prep-doc">
            <Markdown
              collection={collection}
              files={files}
              path={path}
              text={body}
            />
          </article>
        ) : (
          <article className="prep-doc">
            <CopyBlock>{state.text}</CopyBlock>
          </article>
        ))}
      {state.status === "done" && children}
      <p className="help">
        {collection.sha ? (
          <>
            Vendored from {collection.org} at pinned revision{" "}
            <code>{collection.sha.slice(0, 10)}</code> · {collection.license}.
            See THIRD-PARTY-NOTICES.md; content belongs to its authors.
          </>
        ) : (
          <>
            Linked upstream from {collection.org} · {collection.license}. See
            THIRD-PARTY-NOTICES.md; content belongs to its authors.
          </>
        )}
      </p>
    </div>
  );
}
