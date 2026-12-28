import type { NextRequest } from "next/server";
import { session } from "@/db/session";
import { planByCode } from "@/app/billing-plans";
import {
  findSubscriptionByProviderId,
  periodEndFor,
  upsertSubscription,
  verifyRazorpayOrderSignature,
  verifyRazorpaySubscriptionSignature,
} from "@/db/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Confirms a completed Razorpay Checkout payment by signature. The browser
 * only *claims* success; activation happens here after HMAC verification
 * (and is later reconciled by /api/webhooks/razorpay). Handles both
 * subscription payments (payment|subscription) and order payments
 * (order|payment) for one-time plans.
 */
export async function POST(req: NextRequest) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return Response.json({ error: "JSON required" }, { status: 400 });
  if (
    req.headers.get("origin") !==
    (process.env.APP_ORIGIN || req.nextUrl.origin)
  )
    return Response.json({ error: "Bad origin" }, { status: 403 });

  const user = await session().catch(() => null);
  if (!user)
    return Response.json(
      { error: "Sign in with GitHub before verification" },
      { status: 401 },
    );

  const body = (await req.json().catch(() => null)) as {
    razorpay_payment_id?: string;
    razorpay_subscription_id?: string;
    razorpay_order_id?: string;
    razorpay_signature?: string;
  } | null;
  const paymentId = body?.razorpay_payment_id ?? "";
  const signature = body?.razorpay_signature ?? "";
  if (!paymentId || !signature)
    return Response.json({ error: "Missing payment fields" }, { status: 400 });

  const providerId = body?.razorpay_subscription_id || body?.razorpay_order_id;
  if (!providerId)
    return Response.json(
      { error: "Missing subscription or order id" },
      { status: 400 },
    );

  const valid = body.razorpay_subscription_id
    ? verifyRazorpaySubscriptionSignature({
        paymentId,
        subscriptionId: body.razorpay_subscription_id,
        signature,
      })
    : verifyRazorpayOrderSignature({
        orderId: body.razorpay_order_id!,
        paymentId,
        signature,
      });
  if (!valid)
    return Response.json({ error: "Invalid payment signature" }, { status: 400 });

  const existing = await findSubscriptionByProviderId(providerId).catch(
    () => null,
  );
  if (!existing || existing.userId !== user.owner)
    return Response.json(
      { error: "No pending subscription for this payment" },
      { status: 404 },
    );

  const plan = planByCode(existing.planCode);
  if (!plan)
    return Response.json(
      { error: "Unknown plan on subscription" },
      { status: 400 },
    );
  const currentPeriodEnd =
    plan.kind === "subscription"
      ? periodEndFor({ ...plan, days: 365 })
      : periodEndFor(plan);
  await upsertSubscription({
    userId: user.owner,
    provider: "razorpay",
    providerSubId: providerId,
    planCode: plan.code,
    status: "active",
    currentPeriodEnd,
  });

  return Response.json({
    ok: true,
    plan: existing.planCode,
    status: "active",
    currentPeriodEnd,
  });
}
