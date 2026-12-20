import { course } from "../../course";
import { parseRevision } from "../../revision";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { activity } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
export async function GET() {
  if (!process.env.DATABASE_URL) {
    return Response.json({ error: "Database not configured" }, { status: 503 });
  }
  const jar = await cookies();
  const learner = jar.get("workspace")?.value || crypto.randomUUID();
  jar.set("workspace", learner, {
    sameSite: "lax",
    httpOnly: true,
    maxAge: 31536000,
    path: "/",
  });
  const rows = await getDb()
    .select()
    .from(activity)
    .where(eq(activity.learner, learner))
    .orderBy(asc(activity.updated));
  return Response.json(Object.fromEntries(rows.map((r) => [r.item, r.value])));
}
function valid(item: string, value: string) {
  if (item === "theme") return ["dark", "light"].includes(value);
  if (item === "lang") return /^[0-3]$/.test(value);
  const [kind, id, lang, ...rest] = item.split("-");
  if (rest.length || !course.some((x) => x.id === id)) return false;
  if (kind === "code" || kind === "attempt")
    return typeof lang === "string" && /^[0-3]$/.test(lang);
  if (lang !== undefined) return false;
  if (kind === "revision") return value === "" || parseRevision(value) !== null;
  if (kind === "example") {
    try {
      const input = JSON.parse(value);
      return (
        Array.isArray(input) &&
        input.length === 2 &&
        Array.isArray(input[0]) &&
        input[0].length <= 14 &&
        [...input[0], input[1]].every(
          (v) => Number.isInteger(v) && Math.abs(v) <= 99,
        )
      );
    } catch {
      return false;
    }
  }
  return ["visit", "review", "done", "solved", "note", "mark"].includes(kind);
}
export async function POST(req: Request) {
  if (!process.env.DATABASE_URL) {
    return Response.json({ error: "Database not configured" }, { status: 503 });
  }
  const learner = (await cookies()).get("workspace")?.value;
  if (
    !learner ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return new Response(null, { status: 403 });
  const { item, value } = (await req.json().catch(() => null)) ?? {};
  if (
    typeof item !== "string" ||
    !/^\w[\w-]{0,79}$/.test(item) ||
    typeof value !== "string" ||
    value.length > 40000 ||
    !valid(item, value)
  )
    return new Response(null, { status: 400 });
  await getDb()
    .insert(activity)
    .values({ learner, item, value })
    .onConflictDoUpdate({
      target: [activity.learner, activity.item],
      set: { value, updated: new Date() },
    });
  return Response.json({ saved: true });
}
