import type { NextRequest } from "next/server";
import { session } from "@/db/session";
import { planByCode } from "@/app/billing-plans";
import {
  createDodoCheckout,
  createRazorpayOrder,
  createRazorpaySubscription,
  dodoConfigured,
  razorpayConfigured,
} from "@/db/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public provider status so /pricing can badge plans honestly. */
export async function GET() {
  return Response.json({
    razorpay: razorpayConfigured(),
    dodo: dodoConfigured(),
  });
}

/**
 * Front door for paid plans. INR goes to Razorpay (subscription for Annual,
 * order for one-time Sprint/Lifetime); USD goes to Dodo when enabled.
 * Unconfigured providers answer 503 {configured:false} — the UI then shows
 * the launch-soon notice instead of pretending to charge anyone.
 */
export async function POST(req: NextRequest) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return Response.json({ error: "JSON required" }, { status: 400 });
  if (
    req.headers.get("origin") !==
    (process.env.APP_ORIGIN || req.nextUrl.origin)
  )
    return Response.json({ error: "Bad origin" }, { status: 403 });

  const body = (await req.json().catch(() => null)) as {
    plan?: string;
    currency?: string;
  } | null;
  const plan = body?.plan ? planByCode(body.plan) : undefined;
  if (!plan) return Response.json({ error: "Unknown plan" }, { status: 400 });
  if (plan.kind === "free")
    return Response.json(
      { error: "The free plan needs no checkout" },
      { status: 400 },
    );

  const user = await session().catch(() => null);
  if (!user)
    return Response.json(
      { error: "Sign in with GitHub before checkout" },
      { status: 401 },
    );

  const currency = body?.currency === "USD" ? "USD" : "INR";
  try {
    if (currency === "USD") {
      if (!dodoConfigured())
        return Response.json(
          { configured: false, error: "USD checkout is not enabled yet" },
          { status: 503 },
        );
      const out = await createDodoCheckout({
        userId: user.owner,
        login: user.login,
        plan,
        origin: process.env.APP_ORIGIN || req.nextUrl.origin,
      });
      return Response.json({ configured: true, provider: "dodo", ...out });
    }
    if (!razorpayConfigured())
      return Response.json(
        { configured: false, error: "Payments are launching soon" },
        { status: 503 },
      );
    const out =
      plan.kind === "subscription"
        ? await createRazorpaySubscription({
            userId: user.owner,
            login: user.login,
            plan,
          })
        : await createRazorpayOrder({ userId: user.owner, plan });
    return Response.json({ configured: true, provider: "razorpay", ...out });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Checkout failed" },
      { status: 502 },
    );
  }
}
