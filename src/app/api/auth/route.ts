import { getDb } from "@/db";
import { sessions, profiles } from "@/db/schema";
import { flags, random, hash, configured, sessionName } from "@/db/session";
import { eq, lt, or, and } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

const stateName = flags.secure ? "__Host-ag_state" : "ag_state";
const unavailable = () =>
  new Response("Account sign-in unavailable", { status: 503 });
export async function GET(req: NextRequest) {
  if (!configured()) return unavailable();
  const jar = await cookies(),
    query = req.nextUrl.searchParams;
  const origin = process.env.APP_ORIGIN!,
    redirect_uri = origin + "/api/auth";
  const client_id = process.env.GITHUB_CLIENT_ID!;
  if (query.get("login") === "1") {
    const state = random(),
      verifier = random();
    jar.set(stateName, state + "." + verifier, { ...flags, maxAge: 600 });
    const params = new URLSearchParams({
      client_id,
      redirect_uri,
      state,
      scope: "",
      code_challenge: hash(verifier),
      code_challenge_method: "S256",
    });
    return NextResponse.redirect(
      "https://github.com/login/oauth/authorize?" + params,
    );
  }
  const [expected, verifier] = (jar.get(stateName)?.value || "").split(".");
  jar.set(stateName, "", { ...flags, maxAge: 0 });
  const code = query.get("code");
  const failed = () => NextResponse.redirect(origin + "/?auth=failed#me");
  if (
    !expected ||
    !verifier ||
    query.get("state") !== expected ||
    !code ||
    code.length > 300
  )
    return failed();
  try {
    const token = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams({
        client_id,
        client_secret: process.env.GITHUB_CLIENT_SECRET!,
        redirect_uri,
        code,
        code_verifier: verifier,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
      redirect: "error",
    });
    if (!token.ok) return failed();
    const { access_token } = await token.json();
    if (!access_token) return failed();
    const response = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: "Bearer " + access_token,
        "User-Agent": "Algoground",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
      redirect: "error",
    });
    if (!response.ok) return failed();
    const { id, login } = await response.json();
    if (
      !Number.isSafeInteger(id) ||
      typeof login !== "string" ||
      !/^[a-z0-9-]{1,50}$/i.test(login)
    )
      return failed();
    const owner = String(id),
      key = random(),
      maxAge = 14 * 86400,
      previous = jar.get(sessionName)?.value;
    await getDb().transaction(async (tx) => {
      await tx
        .insert(profiles)
        .values({ id: owner, login })
        .onConflictDoUpdate({ target: profiles.id, set: { login } });
      await tx
        .delete(sessions)
        .where(
          or(
            and(eq(sessions.owner, owner), lt(sessions.expires, new Date())),
            eq(sessions.digest, hash(previous || "")),
          ),
        );
      await tx
        .insert(sessions)
        .values({
          digest: hash(key),
          owner,
          expires: new Date(Date.now() + maxAge * 1000),
        });
    });
    jar.set(sessionName, key, { ...flags, maxAge });
    return NextResponse.redirect(origin + "/#me");
  } catch {
    return failed();
  }
}
export async function POST(req: NextRequest) {
  if (
    !process.env.APP_ORIGIN ||
    req.headers.get("origin") !== process.env.APP_ORIGIN
  )
    return new Response(null, { status: 403 });
  const jar = await cookies(),
    key = jar.get(sessionName)?.value;
  if (key)
    await getDb()
      .delete(sessions)
      .where(eq(sessions.digest, hash(key)));
  jar.set(sessionName, "", { ...flags, maxAge: 0 });
  return NextResponse.redirect(process.env.APP_ORIGIN + "/#me", 303);
}
