// Shareable replay payloads: validation + compact hash fallback encoding.
// Pure and dependency-free — shared by the API routes, the client share
// helper and the /replay/[id] page, and unit tested directly. Bounds
// mirror the Studio sandbox (model.parseInput): JSON <= 4096 chars per
// field, depth <= 6, arrays <= 100, strings <= 120 (code/title have their
// own explicit caps), safe integers within ±1,000,000.

export type ReplayKind = "arena" | "studio" | "trace";
export type ReplayPayload = {
  kind: ReplayKind;
  targetId: string;
  title: string;
  codeSnapshot: string;
  inputJson: string;
  statsJson: string;
};
export type ReplayRecord = ReplayPayload & {
  id: string;
  userId: string | null;
  createdAt: string;
};

export const REPLAY_KINDS: ReplayKind[] = ["arena", "studio", "trace"];
const JSON_CAP = 4096;
const CODE_CAP = 12000;
const TITLE_CAP = 120;
const TARGET_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

function boundedJson(text: string): boolean {
  if (text.length > JSON_CAP) return false;
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return false;
  }
  const walk = (x: unknown, depth: number): boolean => {
    if (depth > 6) return false;
    if (Array.isArray(x)) return x.length <= 100 && x.every((v) => walk(v, depth + 1));
    if (x && typeof x === "object")
      return Object.values(x).every((v) => walk(v, depth + 1));
    return (
      x === null ||
      typeof x === "boolean" ||
      (typeof x === "string" && x.length <= 120) ||
      (typeof x === "number" && Number.isSafeInteger(x) && Math.abs(x) <= 1000000)
    );
  };
  return walk(value, 0);
}

const asStr = (x: unknown, cap: number) =>
  typeof x === "string" && x.length <= cap ? x : null;

/** Strict validator: rejects anything outside the sandbox bounds. */
export function validateReplayPayload(
  raw: unknown,
): { ok: true; payload: ReplayPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    return { ok: false, error: "Payload must be an object." };
  const r = raw as Record<string, unknown>;
  const kind = r.kind;
  if (kind !== "arena" && kind !== "studio" && kind !== "trace")
    return { ok: false, error: "Unknown replay kind." };
  const targetId = asStr(r.targetId, 64);
  if (!targetId || !TARGET_RE.test(targetId))
    return { ok: false, error: "Invalid target id." };
  const title = asStr(r.title, TITLE_CAP);
  if (title === null) return { ok: false, error: "Title too long." };
  const codeSnapshot = asStr(r.codeSnapshot, CODE_CAP);
  if (codeSnapshot === null) return { ok: false, error: "Code snapshot too large." };
  const inputJson = asStr(r.inputJson, JSON_CAP);
  if (inputJson === null || !boundedJson(inputJson))
    return { ok: false, error: "Input exceeds sandbox bounds." };
  const statsJson = asStr(r.statsJson, JSON_CAP);
  if (statsJson === null || (statsJson !== "" && !boundedJson(statsJson)))
    return { ok: false, error: "Stats exceed sandbox bounds." };
  return {
    ok: true,
    payload: { kind, targetId, title, codeSnapshot, inputJson, statsJson },
  };
}

/* -------- compact hash fallback (when DATABASE_URL is unset) -------- */

const HASH_CAP = 6000;

function b64urlEncode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Encode to a URL-hash-safe token, or null when it exceeds HASH_CAP. */
export function encodeSharePayload(p: ReplayPayload): string | null {
  const token = b64urlEncode(JSON.stringify(p));
  return token.length <= HASH_CAP ? token : null;
}

export function decodeSharePayload(
  token: string,
): { ok: true; payload: ReplayPayload } | { ok: false; error: string } {
  try {
    const v = validateReplayPayload(JSON.parse(b64urlDecode(token.trim())));
    return v.ok ? v : { ok: false, error: v.error };
  } catch {
    return { ok: false, error: "Unreadable replay link." };
  }
}

export function newReplayId(): string {
  return crypto.randomUUID();
}
