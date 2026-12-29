/**
 * Pure helpers for deciding how a reference collection is described.
 *
 * Some collections are vendored into this repository at a pinned upstream
 * revision; others are only linked (their licenses, e.g. CC-BY-SA, stay
 * upstream). The pin record therefore has no entry for linked collections,
 * and every helper here treats a missing or blank pin as "linked upstream"
 * instead of assuming a revision exists. Keeping this logic free of React
 * lets the node test-suite cover every collection type directly.
 */

export type PinMap = Readonly<Record<string, string | undefined>>;

export const LIBRARY_SLUGS = [
  "ta-python",
  "ta-typescript",
  "ta-website",
  "trekhleb",
  "cp-algorithms",
  "neetcode",
  "doocs",
] as const;

export type LibrarySlug = (typeof LIBRARY_SLUGS)[number];

/** The pinned revision for a slug, or undefined when it is not vendored. */
export function pinOf(pins: PinMap, slug: string): string | undefined {
  const pin = pins?.[slug];
  if (typeof pin !== "string") return undefined;
  const trimmed = pin.trim();
  return trimmed.length ? trimmed : undefined;
}

export type PinStatus =
  | { kind: "vendored"; pin: string; short: string }
  | { kind: "linked" };

/**
 * Classify a slug. `short` is a display abbreviation of the revision and is
 * only present for vendored collections.
 */
export function pinStatus(
  pins: PinMap,
  slug: string,
  shortLength = 7,
): PinStatus {
  const pin = pinOf(pins, slug);
  if (!pin) return { kind: "linked" };
  return { kind: "vendored", pin, short: pin.slice(0, shortLength) };
}

/** Short display form: "pinned 9059f70" for vendored, "linked upstream" otherwise. */
export function pinLabel(pins: PinMap, slug: string): string {
  const status = pinStatus(pins, slug);
  return status.kind === "vendored"
    ? `pinned ${status.short}`
    : "linked upstream";
}

/** Upstream blob URL for a vendored file; null when no revision is pinned. */
export function vendoredBlobUrl(
  pins: PinMap,
  slug: string,
  upstream: string,
  branch: string,
  path: string,
): string | null {
  const pin = pinOf(pins, slug);
  const base = upstream.replace(/\/+$/, "");
  const encoded = path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  if (pin) return `${base}/blob/${pin}/${encoded}`;
  if (branch.trim())
    return `${base}/blob/${encodeURIComponent(branch.trim())}/${encoded}`;
  return null;
}
