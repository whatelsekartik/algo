import { getDb } from "@/db";
import { replays } from "@/db/schema";
import { session } from "@/db/session";
import {
  validateReplayPayload,
  encodeSharePayload,
  newReplayId,
  type ReplayPayload,
} from "../../replay-model";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Basic in-memory rate limit: 30 shares/minute/IP. Per-instance only —
// a backstop against abuse, not a distributed quota (same posture as the
// other public routes).
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const window = (hits.get(ip) ?? []).filter((t) => now - t < 60000);
  window.push(now);
  hits.set(ip, window);
  return window.length > 30;
}

function fallback(p: ReplayPayload) {
  const token = encodeSharePayload(p);
  return Response.json(
    {
      configured: false,
      fallback: "hash",
      ...(token ? { hash: "/replay/x#" + token } : {}),
    },
    { status: 503 },
  );
}

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const v = validateReplayPayload(raw);
  if (!v.ok) return Response.json({ error: v.error }, { status: 400 });
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip))
    return Response.json({ error: "Slow down a moment." }, { status: 429 });
  if (!process.env.DATABASE_URL) return fallback(v.payload);
  try {
    const user = await session().catch(() => null);
    const id = newReplayId();
    await getDb()
      .insert(replays)
      .values({
        id,
        kind: v.payload.kind,
        targetId: v.payload.targetId,
        title: v.payload.title,
        codeSnapshot: v.payload.codeSnapshot,
        inputJson: v.payload.inputJson,
        statsJson: v.payload.statsJson,
        userId: user?.owner ?? null,
      });
    return Response.json({ id, url: "/replay/" + id }, { status: 201 });
  } catch {
    // DB present but table/client failed (e.g. migration 0003 not yet
    // applied): degrade to the hash link instead of erroring the share.
    return fallback(v.payload);
  }
}
