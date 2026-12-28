import { ImageResponse } from "next/og";
import { validateReplayPayload } from "../../replay-model";

export const runtime = "nodejs";
export const alt = "Algoground replay summary";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function load(id: string) {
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
    return null;
  }
}

function ratioLine(statsJson: string): string {
  try {
    const s = JSON.parse(statsJson || "{}") as Record<string, unknown>;
    if (typeof s.leftOps === "number" && typeof s.rightOps === "number") {
      const r =
        s.rightOps > 0 ? (s.leftOps / s.rightOps).toFixed(1) : "—";
      return (
        "brute " +
        s.leftOps +
        " ops vs optimal " +
        s.rightOps +
        " ops · " +
        r +
        "× fewer"
      );
    }
    if (typeof s.events === "number") return s.events + " trace steps";
    if (s.overlap && typeof s.overlap === "object") {
      const o = s.overlap as Record<string, unknown>;
      return (
        "calls " +
        String(o.total ?? 0) +
        " · saved " +
        String(o.callsSaved ?? 0) +
        " · recomputed " +
        String(o.recomputed ?? 0)
      );
    }
    if (typeof s.frames === "number")
      return s.frames + " frames" + (s.failed ? " · hit the limit" : "");
  } catch {
    /* fall through to the generic line */
  }
  return "trace replay · algoground.in";
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const payload = await load(id);
  const title = payload ? payload.title : "Algoground replay";
  const line = payload
    ? ratioLine(payload.statsJson)
    : "brute vs optimal · traces you can step through";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fafafa",
          color: "#111111",
          padding: "56px 64px",
          border: "6px solid #111111",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "monospace",
            fontSize: 22,
            letterSpacing: 3,
          }}
        >
          <span>ALGOGROUND</span>
          <span>{payload ? payload.kind.toUpperCase() : "REPLAY"}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05 }}>
            {title.slice(0, 60)}
          </div>
          <div style={{ fontFamily: "monospace", fontSize: 30 }}>{line}</div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "monospace",
            fontSize: 22,
          }}
        >
          <span>step through it · predict · break &amp; fix</span>
          <span>algoground.in</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
