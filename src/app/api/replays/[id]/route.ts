import { getDb } from "@/db";
import { replays } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!UUID_RE.test(id))
    return Response.json({ error: "Not found." }, { status: 404 });
  if (!process.env.DATABASE_URL)
    return Response.json({ configured: false, fallback: "hash" }, { status: 503 });
  try {
    const [row] = await getDb()
      .select()
      .from(replays)
      .where(eq(replays.id, id))
      .limit(1);
    if (!row) return Response.json({ error: "Not found." }, { status: 404 });
    return Response.json({
      id: row.id,
      kind: row.kind,
      targetId: row.targetId,
      title: row.title,
      codeSnapshot: row.codeSnapshot,
      inputJson: row.inputJson,
      statsJson: row.statsJson,
      createdAt: row.createdAt,
    });
  } catch {
    return Response.json({ configured: false, fallback: "hash" }, { status: 503 });
  }
}
