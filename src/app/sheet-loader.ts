import { localPath, sheetsBySlug, topSlugs } from "./sheet-catalog.ts";

type Pack = Record<string, string>;
let bundle: Promise<Pack> | undefined;
export function preloadTopSheets() {
  // A single promise covers simultaneous opens, Strict Mode and later visits.
  return (bundle ??= fetch("/api/cheatsheets", {
    signal: AbortSignal.timeout(12000),
  })
    .then(async (response) => {
      if (!response.ok) throw new Error("Sheet bundle unavailable");
      const { sheets } = await response.json();
      if (
        !topSlugs.every(
          (id) => typeof sheets?.[id] === "string" && sheets[id].trim(),
        )
      )
        throw new Error("Incomplete sheet bundle");
      return sheets as Pack;
    })
    .catch((error) => {
      bundle = undefined;
      throw error;
    }));
}
export async function loadSheet(slug: string, signal: AbortSignal) {
  const entry = sheetsBySlug.get(slug);
  if (!entry || entry.live) throw new Error("Unknown local sheet");
  if (topSlugs.includes(slug)) {
    const pack = await preloadTopSheets().catch(() => null);
    if (pack) return pack[slug];
  }
  // A missing bundle should never take the whole reader down.
  signal.throwIfAborted();
  const response = await fetch("/" + localPath(slug), { signal });
  if (!response.ok) throw new Error("Sheet unavailable");
  return response.text();
}
