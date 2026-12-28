import type { NextRequest } from "next/server";
import { planByCode } from "@/app/billing-plans";
import {
  claimWebhookEvent,
  findSubscriptionByProviderId,
  upsertSubscription,
  verifyDodoWebhookSignature,
} from "@/db/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

type DodoEvent = {
  type?: string;
  data?: {
    subscription_id?: string;
    status?: string;
    current_period_end?: string;
    metadata?: Record<string, string>;
  };
};

/**
 * Dodo Payments webhook receiver (only active when USD checkout is enabled).
 * Verifies the standard-webhooks signature, deduplicates on the provider
 * event id, and reconciles subscription state. Payload field names follow
 * Dodo's documented event shape — re-verify against current docs before
 * enabling in production.
 */
export async function POST(req: NextRequest) {
  if (!process.env.DODO_WEBHOOK_SECRET)
    return Response.json({ error: "Webhook not configured" }, { status: 503 });
  const rawBody = await req.text();
  const eventId = req.headers.get("webhook-id");
  if (
    !verifyDodoWebhookSignature({
      rawBody,
      id: eventId,
      timestamp: req.headers.get("webhook-timestamp"),
      signatureHeader: req.headers.get("webhook-signature"),
    })
  )
    return Response.json({ error: "Invalid signature" }, { status: 400 });

  const first = await claimWebhookEvent("dodo", eventId!).catch(() => false);
  if (!first) return Response.json({ received: true, duplicate: true });

  let event: DodoEvent = {};
  try {
    event = JSON.parse(rawBody) as DodoEvent;
  } catch {
    return Response.json({ received: true, ignored: true });
  }
  const data = event.data ?? {};
  const providerSubId = data.subscription_id;
  if (!providerSubId) return Response.json({ received: true, ignored: true });

  const existing = await findSubscriptionByProviderId(providerSubId).catch(
    () => null,
  );
  const userId = existing?.userId || data.metadata?.user_id;
  const planCode =
    existing?.planCode || data.metadata?.plan_code;
  const plan = planCode ? planByCode(planCode) : undefined;
  if (!userId || !plan)
    return Response.json({ received: true, ignored: "unknown user/plan" });

  const status =
    data.status === "active"
      ? "active"
      : data.status === "cancelled"
        ? "cancelled"
        : (data.status ?? existing?.status ?? "pending");
  const currentPeriodEnd = data.current_period_end
    ? new Date(data.current_period_end)
    : (existing?.currentPeriodEnd ?? null);

  await upsertSubscription({
    userId,
    provider: "dodo",
    providerSubId,
    planCode: plan.code,
    status,
    currentPeriodEnd,
  });
  return Response.json({ received: true });
}
