import type { NextRequest } from "next/server";
import { session } from "@/db/session";
import { planByCode } from "@/app/billing-plans";
import {
  createRazorpaySubscription,
  razorpayConfigured,
} from "@/db/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Razorpay-specific entry point: creates a subscription for a recurring plan
 * (currently Annual). One-time plans go through /api/checkout orders instead.
 * Answers 503 {configured:false} until Razorpay keys are set.
 */
export async function POST(req: NextRequest) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return Response.json({ error: "JSON required" }, { status: 400 });
  if (
    req.headers.get("origin") !==
    (process.env.APP_ORIGIN || req.nextUrl.origin)
  )
    return Response.json({ error: "Bad origin" }, { status: 403 });
  if (!razorpayConfigured())
    return Response.json(
      { configured: false, error: "Payments are launching soon" },
      { status: 503 },
    );

  const body = (await req.json().catch(() => null)) as {
    plan?: string;
  } | null;
  const plan = body?.plan ? planByCode(body.plan) : undefined;
  if (!plan || plan.kind !== "subscription")
    return Response.json(
      { error: "This endpoint is for subscription plans" },
      { status: 400 },
    );

  const user = await session().catch(() => null);
  if (!user)
    return Response.json(
      { error: "Sign in with GitHub before checkout" },
      { status: 401 },
    );

  try {
    const out = await createRazorpaySubscription({
      userId: user.owner,
      login: user.login,
      plan,
    });
    return Response.json({ configured: true, provider: "razorpay", ...out });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Subscription failed" },
      { status: 502 },
    );
  }
}
