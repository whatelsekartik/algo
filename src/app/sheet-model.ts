export type ReferenceBlock = {
  group: string;
  title: string;
  body: string;
  index: number;
};
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
const titleOf = (s: string) =>
  s
    .replace(/\s*\{[:.#][^{}]*\}\s*$/, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*\x60]/g, "")
    .trim();

// The upstream publication uses H2 chapters and H3 entries. Respect fenced
// programs so shell comments and Markdown examples remain part of their entry.
export function splitSheet(source: string) {
  const blocks: ReferenceBlock[] = [];
  const lines = source
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .replace(/^\s*---\n[\s\S]*?\n---[ \t]*\n/, "")
    .split("\n");
  let group = "Overview",
    title = "",
    fence = "",
    comment = false;
  const body: string[] = [];
  function flush() {
    const text = body.join("\n").trim();
    if (text)
      blocks.push({
        group,
        title: title || group,
        body: text,
        index: blocks.length,
      });
    body.length = 0;
  }
  for (const raw of lines) {
    if (fence) {
      body.push(raw);
      const marker = raw.trim();
      if (marker.startsWith(fence) && [...marker].every((c) => c === fence[0]))
        fence = "";
      continue;
    }
    const start = raw.match(/^ {0,3}(\x60{3,}|~{3,})/);
    if (start && !comment) {
      fence = start[1];
      body.push(raw);
      continue;
    }
    let line = raw;
    if (comment) {
      if (!line.includes("-->")) continue;
      line = line.slice(line.indexOf("-->") + 3);
      comment = false;
    }
    if (line.trimStart().startsWith("<!--")) {
      if (!line.includes("-->")) {
        comment = true;
        continue;
      }
      line = line.slice(line.indexOf("-->") + 3);
    }
    // Hexo ({.row}) and kramdown ({: .intro}) attribute lines, plus any
    // Liquid/Jekyll tag line ({% ... %}), carry no reader content. The
    // closing brace is optional: spacemacs.md ships one unclosed
    // "{: .-shortcuts" line in the MIT snapshot.
    if (/^\s*\{[:.#][^{}]*\}?\s*$/.test(line)) continue;
    if (/^\s*\{%[^%]*%\}\s*$/.test(line)) continue;
    const heading = line.match(/^(#{1,3})\s+(.+)/);
    if (heading) {
      flush();
      const name = titleOf(heading[2]);
      if (heading[1].length < 3) {
        group = name || "Overview";
        title = "";
      } else title = name;
      continue;
    }
    body.push(
      line
        .replace(/<\/?(?:yel|red|green|blue|kbd|sup|sub)>/gi, "")
        .replace(/<br\s*\/?>/gi, " · ")
        .replace(/\s*\{:[^{}]*\}\s*$/, ""),
    );
  }
  flush();
  return blocks;
}

// Keep a command attached to its explanation. Tables keep their headings
// when filtering shortcut or option rows. Other Markdown stays intact.
export function matchBlock(block: ReferenceBlock, query: string) {
  const q = query.toLowerCase().trim();
  if (
    !q ||
    block.title.toLowerCase().includes(q) ||
    block.group.toLowerCase().includes(q)
  )
    return block.body;
  if (!block.body.toLowerCase().includes(q)) return "";
  const lines = block.body.split("\n");
  if (lines.length > 2 && lines.every((l) => l.trim().startsWith("|")))
    return lines
      .filter((l, i) => i < 2 || l.toLowerCase().includes(q))
      .join("\n");
  const pairs = block.body.split(/\n{2,}(?=[^\s\x60~|#][^\n]*\n+\x60{3})/g);
  if (
    pairs.length > 1 &&
    pairs.every((part) => part.match(/^\x60{3}/gm)?.length === 2)
  )
    return pairs.filter((part) => part.toLowerCase().includes(q)).join("\n\n");
  return block.body;
}
export function copySource(s: string, lang: string) {
  const code = s.replace(/\n$/, "");
  return /^(shell|bash|sh|zsh|console)$/.test(lang)
    ? code.replace(/^\$ /gm, "")
    : code;
}
