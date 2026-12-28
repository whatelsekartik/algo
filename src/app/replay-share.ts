// Client-side replay sharing: persist via POST /api/replays when a
// database is configured, otherwise fall back to a compact hash link
// (/replay/x#<token>) that needs no server state. Either way the caller
// gets a URL to copy — sharing never hard-fails in the UI.
import {
  encodeSharePayload,
  type ReplayPayload,
} from "./replay-model";

export type ShareOutcome =
  | { url: string; persisted: boolean }
  | { url: string; persisted: false; note: string };

export async function shareReplay(p: ReplayPayload): Promise<ShareOutcome> {
  const hashFallback = (): ShareOutcome => {
    const token = encodeSharePayload(p);
    if (token)
      return {
        url: location.origin + "/replay/x#" + token,
        persisted: false,
        note: "Database sharing is off — this link carries the replay in its hash.",
      };
    return {
      url: location.origin + "/replay/x",
      persisted: false,
      note: "Replay is too large for a hash link and the database is unavailable.",
    };
  };
  try {
    const res = await fetch("/api/replays", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    const data = (await res.json().catch(() => null)) as {
      url?: string;
      hash?: string;
    } | null;
    if (res.ok && data?.url)
      return { url: location.origin + data.url, persisted: true };
    if (data?.hash)
      return {
        url: location.origin + data.hash,
        persisted: false,
        note: "Database sharing is off — this link carries the replay in its hash.",
      };
    return hashFallback();
  } catch {
    return hashFallback();
  }
}
