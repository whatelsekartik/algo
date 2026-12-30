import { validHundred } from "../../hundred/model";
import { validCheck } from "../../courses/progress";
import { course } from "../../course";
import { parseRevision } from "../../revision";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { activity, entries, history } from "@/db/schema";
import { eq, asc, desc } from "drizzle-orm";
import { session, flags, configured, sessionName } from "@/db/session";
import { experiment } from "../../studio/registry";
import { parseInput } from "../../studio/model";
import { languageTopics, languageNames } from "../../language-content";
import { focusLessons } from "../../language-focus-content";
import type { NextRequest } from "next/server";
const quizIds = new Set(
  languageNames.flatMap((l, i) => [
    ...languageTopics.map((t) => i + "-s-" + t.id),
    ...focusLessons[l].map((t) => i + "-f-" + t.id),
  ]),
);
const guest = (v?: string) => (v && /^[a-f0-9-]{36}$/i.test(v) ? v : null);
export async function GET() {
  const jar = await cookies();
  if (!process.env.DATABASE_URL) return Response.json({ local: true });
  try {
    const user = await session();
    if (!user && jar.has(sessionName))
      jar.set(sessionName, "", { ...flags, maxAge: 0 });
    const headers = { "Cache-Control": "private, no-store" };
    if (user) {
      const rows = await getDb()
        .select()
        .from(entries)
        .where(eq(entries.owner, user.owner))
        .orderBy(asc(entries.updated));
      const events = await getDb()
        .select({
          kind: history.kind,
          topic: history.topic,
          created: history.created,
        })
        .from(history)
        .where(eq(history.owner, user.owner))
        .orderBy(desc(history.created))
        .limit(30);
      return Response.json(
        {
          account: user.login,
          events,
          data: Object.fromEntries(
            rows.map((r) => [
              [r.kind, r.topic, r.variant].filter(Boolean).join("-"),
              r.value,
            ]),
          ),
        },
        { headers },
      );
    }
    const learner = guest(jar.get("workspace")?.value) || crypto.randomUUID();
    jar.set("workspace", learner, { ...flags, maxAge: 31536000 });
    const rows = await getDb()
      .select()
      .from(activity)
      .where(eq(activity.learner, learner))
      .orderBy(asc(activity.updated));
    return Response.json(
      {
        account: "",
        auth: configured(),
        data: Object.fromEntries(rows.map((r) => [r.item, r.value])),
      },
      { headers },
    );
  } catch {
    return Response.json({ error: "Workspace unavailable" }, { status: 503 });
  }
}
function valid(item: string, value: string) {
  if (validHundred(item, value)) return true;
  if (item.startsWith("coursecheck-")) return validCheck(item, value);
  if (item === "theme") return ["dark", "light"].includes(value);
  if (item === "lang") return /^[0-3]$/.test(value);
  if (/^(draft|input|retry|passed|task|cleared|journal|pin)-/.test(item)) {
    const [prefix, ...parts] = item.split("-"),
      unit = experiment(parts.join("-"));
    if (!unit) return false;
    if (prefix === "draft" || prefix === "task" || prefix === "journal")
      return true;
    if (prefix === "input") {
      try {
        parseInput(unit, value);
        return true;
      } catch {
        return false;
      }
    }
    return value === "" || value === "yes";
  }
  if (item.startsWith("prediction-")) {
    // Predict-the-Next-Step outcome for a studio experiment (Fog of War).
    const id = item.slice("prediction-".length);
    return !!experiment(id) && (value === "hit" || value === "miss");
  }
  if (item.startsWith("quiz-"))
    return (value === "yes" || value === "retry") && quizIds.has(item.slice(5));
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
  if (kind === "visit") return /^\d{1,16}$/.test(value);
  return (
    kind === "note" ||
    (["review", "done", "solved", "mark"].includes(kind) &&
      (value === "" || value === "yes"))
  );
}

export async function POST(req: NextRequest) {
  if (!process.env.DATABASE_URL) return new Response(null, { status: 503 });
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("origin") !== (process.env.APP_ORIGIN || req.nextUrl.origin)
  )
    return new Response(null, { status: 403 });
  const reader = req.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  let size = 0;
  const parts: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 170000) {
      await reader.cancel();
      return new Response(null, { status: 413 });
    }
    parts.push(value);
  }
  let payload;
  try {
    payload = JSON.parse(Buffer.concat(parts).toString());
  } catch {
    return new Response(null, { status: 400 });
  }
  if (payload?.importGuest === true) {
    const user = await session();
    if (!user || user.login !== payload.account)
      return new Response(null, { status: 403 });
    const learner = guest((await cookies()).get("workspace")?.value);
    if (!learner) return Response.json({ added: {} });
    const added = await getDb().transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(activity)
        .where(eq(activity.learner, learner));
      const values = rows
        .filter((r) => r.value && valid(r.item, r.value))
        .map((r) => {
          const [kind, ...rest] = r.item.split("-");
          const variant =
            kind === "attempt" || kind === "code" ? rest.pop()! : "";
          return {
            owner: user.owner,
            kind,
            topic: rest.join("-"),
            variant,
            value: r.value,
          };
        });
      const result: Record<string, string> = {};
      for (let i = 0; i < values.length; i += 200) {
        const inserted = await tx
          .insert(entries)
          .values(values.slice(i, i + 200))
          .onConflictDoNothing()
          .returning();
        for (const row of inserted)
          result[[row.kind, row.topic, row.variant].filter(Boolean).join("-")] =
            row.value;
      }
      return result;
    });
    return Response.json(
      { added },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }
  const { item, value, account } = payload ?? {};
  if (
    typeof item !== "string" ||
    !/^\w[\w-]{0,79}$/.test(item) ||
    typeof value !== "string" ||
    value.length > 40000 ||
    !valid(item, value)
  )
    return new Response(null, { status: 400 });
  const user = await session();
  const jar = await cookies();
  if ((!user && jar.has(sessionName)) || account !== (user?.login ?? ""))
    return new Response(null, { status: 409 });
  if (user) {
    const [kind, ...rest] = item.split("-");
    const variant = kind === "attempt" || kind === "code" ? rest.pop()! : "";
    const topic = rest.join("-"),
      owner = user.owner;
    await getDb().transaction(async (tx) => {
      await tx
        .insert(entries)
        .values({ owner, kind, topic, variant, value })
        .onConflictDoUpdate({
          target: [entries.owner, entries.kind, entries.topic, entries.variant],
          set: { value, updated: new Date() },
        });
      if (
        value &&
        ([
          "done",
          "solved",
          "passed",
          "cleared",
          "hs",
          "hm",
          "quiz",
          "revision",
          "retry",
        ].includes(kind) ||
          // Prediction misses feed the learner history for revision.
          (kind === "prediction" && value === "miss"))
      )
        await tx
          .insert(history)
          .values({ id: crypto.randomUUID(), owner, kind, topic });
    });
  } else {
    const learner = guest(jar.get("workspace")?.value);
    if (!learner) return new Response(null, { status: 403 });
    await getDb()
      .insert(activity)
      .values({ learner, item, value })
      .onConflictDoUpdate({
        target: [activity.learner, activity.item],
        set: { value, updated: new Date() },
      });
  }
  return Response.json({ saved: true });
}
