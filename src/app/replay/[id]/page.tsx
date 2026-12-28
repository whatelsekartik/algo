import type { Metadata } from "next";
import ReplayView from "./replay-view";
import { validateReplayPayload, type ReplayPayload } from "../../replay-model";

export const dynamic = "force-dynamic";

async function fetchReplay(id: string): Promise<ReplayPayload | null> {
  if (id === "x" || !process.env.DATABASE_URL) return null;
  try {
    const [{ getDb }, { replays }, { eq }] = await Promise.all([
      import("@/db"),
      import("@/db/schema"),
      import("drizzle-orm"),
    ]);
    const [row] = await getDb()
      .select()
      .from(replays)
      .where(eq(replays.id, id))
      .limit(1);
    if (!row) return null;
    const v = validateReplayPayload({
      kind: row.kind,
      targetId: row.targetId,
      title: row.title,
      codeSnapshot: row.codeSnapshot,
      inputJson: row.inputJson,
      statsJson: row.statsJson,
    });
    return v.ok ? v.payload : null;
  } catch {
    return null; // DB absent/unmigrated: the client falls back to the API/hash.
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const payload = await fetchReplay(id);
  const title = payload
    ? payload.title + " · Algoground replay"
    : "Algoground replay";
  return {
    title,
    description:
      "A shareable Algoground trace/race replay, re-executed live in the browser sandbox.",
  };
}

export default async function ReplayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const initial = await fetchReplay(id);
  return (
    <main className="workspace prep-page">
      <div className="crumb">
        <a href="#arena">Pattern Arena</a> / Replay
      </div>
      <ReplayView initial={initial} id={id} />
    </main>
  );
}
