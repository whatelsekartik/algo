"use client";
import {
  Children,
  useLayoutEffect,
  isValidElement,
  memo,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Check,
  Copy,
  GitBranch,
  Terminal,
  Settings2,
  ArrowLeftRight,
  History,
  Hash,
  Braces,
  FolderPlus,
  BookOpen,
} from "lucide-react";
import { Markdown, rewriteHref, type Collection } from "./vendor-md";
import { copySource, slugify, type ReferenceBlock } from "./sheet-model";

function EntryCode({ raw, lang }: { raw: string; lang: string }) {
  const [status, update] = useState("");
  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => update(""), 1700);
    return () => clearTimeout(t);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(copySource(raw, lang));
      update("Copied");
    } catch {
      update("Select manually");
    }
  }
  const code = raw.replace(/\n$/, "");
  const tokens = code.split(
    /(\/\/[^\n]*|^#[^!\n]*$|"(?:\\.|[^"\\])*"|'[^'\n]*'|^\$ |--?[\w-]+|\b(?:git|sudo|docker|npm|python|pip|const|import|let|from|if|return|int|def|class|true|false|function|void|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE)\b|\[[^\]\n]+\])/gm,
  );
  return (
    <div className="sheetSample">
      <pre>
        <code>
          {tokens.map((v, i) =>
            i % 2 ? (
              <span
                key={i}
                className={
                  /^(\/\/|#)/.test(v)
                    ? "com"
                    : /^["']/.test(v)
                      ? "literal"
                      : v.startsWith("-")
                        ? "flag"
                        : v.startsWith("[")
                          ? "arg"
                          : v === "$ "
                            ? "prompt"
                            : "kw"
                }
              >
                {v}
              </span>
            ) : (
              v
            ),
          )}
        </code>
      </pre>
      <button
        aria-label={status || "Copy snippet"}
        title={status || "Copy snippet"}
        onClick={copy}
      >
        {status === "Copied" ? <Check /> : <Copy />}
        {status && <span role="status">{status}</span>}
      </button>
    </div>
  );
}
function icon(title: string, index: number) {
  if (/branch/i.test(title)) return <GitBranch size={16} />;
  if (/config|setting/i.test(title)) return <Settings2 size={16} />;
  if (/creat|init/i.test(title)) return <FolderPlus size={16} />;
  if (/chang|sync|remote/i.test(title)) return <ArrowLeftRight size={16} />;
  if (/log|history/i.test(title)) return <History size={16} />;
  const Icon = [Terminal, Braces, BookOpen, Hash][index % 4];
  return <Icon size={16} />;
}

function getPre(children: ReactNode) {
  const child = Children.toArray(children)[0];
  if (
    !isValidElement<{ className?: string; children?: string }>(child) ||
    typeof child.props.children !== "string"
  )
    return <pre>{children}</pre>;
  return (
    <EntryCode
      raw={child.props.children}
      lang={child.props.className?.replace(/^language-/, "") || ""}
    />
  );
}
export const SheetBlock = memo(function SheetBlock({
  collection,
  path,
  files,
  block,
  body,
  marks,
}: {
  collection: Collection;
  path: string;
  files: Set<string>;
  block: ReferenceBlock;
  body: string;
  marks: Map<string, number>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const inner = ref.current;
    if (!inner) return;
    function measure(height: number) {
      inner?.parentElement?.style.setProperty(
        "--rows",
        String(Math.ceil((height + 16) / 4)),
      );
    }
    measure(inner.getBoundingClientRect().height);
    const observer = new ResizeObserver(([{ contentRect }]) =>
      measure(contentRect.height),
    );
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={"sheetBlock tone" + (block.index % 5)}
      id={"entry-" + block.index}
    >
      <div ref={ref}>
        <div className="sheetBlockTitle">
          {icon(block.title, block.index)}
          <h3>{block.title}</h3>
        </div>
        <div className="sheetBody">
          <Markdown
            collection={collection}
            files={files}
            path={path}
            text={body}
            overrides={{
              pre: ({ children }) => getPre(children),
              table: ({ children }) => (
                <div className="sheetTable">
                  <table>{children}</table>
                </div>
              ),
              a: ({ href, children }) => {
                if (!href) return <span>{children}</span>;
                if (href.startsWith("#")) {
                  const target = marks.get(slugify(href.slice(1)));
                  if (target === undefined) return <span>{children}</span>;
                  return (
                    <button
                      className="sheetJump"
                      onClick={() =>
                        document
                          .getElementById("entry-" + target)
                          ?.scrollIntoView({ block: "start" })
                      }
                    >
                      {children}
                    </button>
                  );
                }
                const local =
                  href
                    .split(/[?#]/)[0]
                    .replace(/^https?:\/\/devhints\.io\//i, "")
                    .replace(/^\.?\/+|\/$/g, "")
                    .replace(/\.md$/, "") + ".md";
                if (files.has(local))
                  return (
                    <a href={"#cheatsheets/" + encodeURIComponent(local)}>
                      {children}
                    </a>
                  );
                const link = rewriteHref(collection, files, path, href);
                if (link.kind === "dead") return <span>{children}</span>;
                return (
                  <a
                    href={link.url}
                    target={link.kind === "external" ? "_blank" : undefined}
                    rel="noreferrer"
                  >
                    {children}
                  </a>
                );
              },
            }}
          />
        </div>
      </div>
    </section>
  );
});
