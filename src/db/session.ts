import { getDb } from "./index";
import { sessions, profiles } from "./schema";
import { and, eq, gt } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
export const random = () => randomBytes(32).toString("base64url");
export const hash = (s: string) =>
  createHash("sha256").update(s).digest("base64url");
export const flags = {
  sameSite: "lax",
  httpOnly: true,
  path: "/",
  secure: process.env.NODE_ENV === "production",
} as const;
export const sessionName = flags.secure ? "__Host-ag_session" : "ag_session";
export function configured() {
  const origin = process.env.APP_ORIGIN;
  if (
    !origin ||
    !process.env.DATABASE_URL ||
    !process.env.GITHUB_CLIENT_ID ||
    !process.env.GITHUB_CLIENT_SECRET
  )
    return false;
  try {
    return (
      origin === new URL(origin).origin &&
      (origin.startsWith("https://") ||
        (!flags.secure && new URL(origin).hostname === "localhost"))
    );
  } catch {
    return false;
  }
}
export async function session() {
  const token = (await cookies()).get(sessionName)?.value;
  if (!token) return null;
  const [row] = await getDb()
    .select({ owner: profiles.id, login: profiles.login })
    .from(sessions)
    .innerJoin(profiles, eq(sessions.owner, profiles.id))
    .where(
      and(eq(sessions.digest, hash(token)), gt(sessions.expires, new Date())),
    );
  return row ?? null;
}
