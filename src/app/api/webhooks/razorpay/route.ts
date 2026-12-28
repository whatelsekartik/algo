import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { planByCode } from "@/app/billing-plans";
import {
  claimWebhookEvent,
  findSubscriptionByProviderId,
  periodEndFor,
  razorpayWebhookConfigured,
  upsertSubscription,
  verifyRazorpayWebhookSignature,
} from "@/db/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

type Entity = {
  id?: string;
  current_end?: number;
  order_id?: string;
  notes?: Record<string, string>;
};

/**
 * Razorpay webhook receiver. The signature over the raw body is verified
 * first; delivery is then made idempotent with `webhook_events` (event id =
 * SHA-256 of the raw body, since Razorpay webhooks carry no event id), and
 * subscription/order state is reconciled into `subscriptions`.
 */
export async function POST(req: NextRequest) {
  if (!razorpayWebhookConfigured())
    return Response.json(
      { error: "Webhook not configured" },
      { status: 503 },
    );
  const rawBody = await req.text();
  if (
    !verifyRazorpayWebhookSignature(
      rawBody,
      req.headers.get("x-razorpay-signature"),
    )
  )
    return Response.json({ error: "Invalid signature" }, { status: 400 });

  const eventId = createHash("sha256").update(rawBody).digest("hex");
  const first = await claimWebhookEvent("razorpay", eventId).catch(() => false);
  if (!first) return Response.json({ received: true, duplicate: true });

  const payload = (await Promise.resolve(rawBody).then((s) => {
    try {
      return JSON.parse(s) as {
        event?: string;
        payload?: {
          subscription?: { entity?: Entity };
          payment?: { entity?: Entity };
        };
      };
    } catch {
      return {};
    }
  })) as {
    event?: string;
    payload?: {
      subscription?: { entity?: Entity };
      payment?: { entity?: Entity };
    };
  };

  const sub = payload.payload?.subscription?.entity;
  const payment = payload.payload?.payment?.entity;
  const providerSubId = sub?.id || payment?.order_id;
  if (!providerSubId || !payload.event)
    return Response.json({ received: true, ignored: true });

  const existing = await findSubscriptionByProviderId(providerSubId).catch(
    () => null,
  );
  const userId =
    existing?.userId ||
    sub?.notes?.user_id ||
    payment?.notes?.user_id ||
    undefined;
  const planCode =
    existing?.planCode || sub?.notes?.plan_code || payment?.notes?.plan_code;
  const plan = planCode ? planByCode(planCode) : undefined;
  if (!userId || !plan)
    return Response.json({ received: true, ignored: "unknown user/plan" });

  const statusByEvent: Record<string, string> = {
    "subscription.activated": "active",
    "subscription.charged": "active",
    "subscription.pending": "pending",
    "subscription.cancelled": "cancelled",
    "subscription.completed": "completed",
    "subscription.expired": "expired",
    "payment.captured": "active",
    "payment.failed": existing?.status ?? "pending",
  };
  const status = statusByEvent[payload.event];
  if (!status) return Response.json({ received: true, ignored: true });

  const currentPeriodEnd = sub?.current_end
    ? new Date(sub.current_end * 1000)
    : plan.kind === "subscription" && status === "active"
      ? periodEndFor({ ...plan, days: 365 })
      : plan.kind !== "subscription" && status === "active"
        ? periodEndFor(plan)
        : (existing?.currentPeriodEnd ?? null);

  await upsertSubscription({
    userId,
    provider: "razorpay",
    providerSubId,
    planCode: plan.code,
    status,
    currentPeriodEnd,
  });
  return Response.json({ received: true });
}
