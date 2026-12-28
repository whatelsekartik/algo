/**
 * Server-side billing helpers (Razorpay for INR, Dodo for USD when enabled).
 *
 * Everything is env-gated, mirroring the Judge0 route: with no provider keys
 * configured, checkout endpoints answer `{configured:false}` / 503 and the UI
 * says payments are launching soon — never a fake success. Required env:
 *
 *   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
 *   RAZORPAY_PLAN_ANNUAL           (subscription plan id from the dashboard)
 *   DODO_API_KEY, DODO_WEBHOOK_SECRET (only when USD checkout is enabled)
 *   DODO_PRODUCT_SPRINT / _ANNUAL / _LIFETIME
 *
 * Card/UPI details never touch this server: Razorpay's hosted modal collects
 * them, and the payment is confirmed here by signature verification plus the
 * provider webhook (idempotent via `webhook_events`).
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb } from "./index.ts";
import { subscriptions, webhookEvents } from "./schema.ts";
import { planByCode, type PlanCode, type PlanInfo } from "../app/billing-plans.ts";

export const hmacHex = (data: string, secret: string) =>
  createHmac("sha256", secret).update(data).digest("hex");

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/* ---------------- provider configuration ---------------- */

export const razorpayConfigured = () =>
  Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

export const razorpayWebhookConfigured = () =>
  Boolean(razorpayConfigured() && process.env.RAZORPAY_WEBHOOK_SECRET);

export const dodoConfigured = () => Boolean(process.env.DODO_API_KEY);

const razorpayPlanId = (plan: PlanInfo) =>
  plan.code === "annual" ? process.env.RAZORPAY_PLAN_ANNUAL : undefined;

const dodoProductId = (plan: PlanInfo) =>
  process.env[
    `DODO_PRODUCT_${plan.code.toUpperCase()}`
  ] as string | undefined;

/* ---------------- signature verification (pure, unit-tested) ---------------- */

/** Razorpay Checkout signature for a subscription payment: payment|subscription. */
export function verifyRazorpaySubscriptionSignature(input: {
  paymentId: string;
  subscriptionId: string;
  signature: string;
  secret?: string;
}) {
  const secret = input.secret ?? process.env.RAZORPAY_KEY_SECRET ?? "";
  if (!secret || !input.signature) return false;
  return safeEqual(
    hmacHex(`${input.paymentId}|${input.subscriptionId}`, secret),
    input.signature,
  );
}

/** Razorpay Checkout signature for an order payment: order|payment. */
export function verifyRazorpayOrderSignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret?: string;
}) {
  const secret = input.secret ?? process.env.RAZORPAY_KEY_SECRET ?? "";
  if (!secret || !input.signature) return false;
  return safeEqual(
    hmacHex(`${input.orderId}|${input.paymentId}`, secret),
    input.signature,
  );
}

/** Razorpay webhook signature over the raw request body. */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string | null,
  secret?: string,
) {
  const s = secret ?? process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  if (!s || !signature) return false;
  return safeEqual(hmacHex(rawBody, s), signature);
}

/**
 * Dodo (standard-webhooks / svix-style) signature:
 * signed content is `${webhook-id}.${webhook-timestamp}.${rawBody}` and the
 * `webhook-signature` header carries `v1,<base64 HMAC-SHA256>`.
 */
export function verifyDodoWebhookSignature(input: {
  rawBody: string;
  id: string | null;
  timestamp: string | null;
  signatureHeader: string | null;
  secret?: string;
}) {
  const secret = input.secret ?? process.env.DODO_WEBHOOK_SECRET ?? "";
  if (!secret || !input.id || !input.timestamp || !input.signatureHeader)
    return false;
  const expected = createHmac("sha256", secret)
    .update(`${input.id}.${input.timestamp}.${input.rawBody}`)
    .digest("base64");
  return input.signatureHeader
    .split(" ")
    .some((part) => safeEqual(part.replace(/^v1,/, ""), expected));
}

/* ---------------- subscription bookkeeping ---------------- */

export type SubscriptionUpsert = {
  userId: string;
  provider: "razorpay" | "dodo";
  providerSubId: string;
  planCode: PlanCode;
  status: string;
  currentPeriodEnd?: Date | null;
};

export async function upsertSubscription(row: SubscriptionUpsert) {
  const values = {
    id: crypto.randomUUID(),
    userId: row.userId,
    provider: row.provider,
    providerSubId: row.providerSubId,
    planCode: row.planCode,
    status: row.status,
    currentPeriodEnd: row.currentPeriodEnd ?? null,
    updatedAt: new Date(),
  };
  await getDb()
    .insert(subscriptions)
    .values(values)
    .onConflictDoUpdate({
      target: [subscriptions.providerSubId],
      set: {
        userId: values.userId,
        provider: values.provider,
        planCode: values.planCode,
        status: values.status,
        currentPeriodEnd: values.currentPeriodEnd,
        updatedAt: values.updatedAt,
      },
    });
}

/** Returns true the first time an event id is seen (webhook idempotency). */
export async function claimWebhookEvent(provider: string, eventId: string) {
  const inserted = await getDb()
    .insert(webhookEvents)
    .values({ eventId, provider })
    .onConflictDoNothing({ target: [webhookEvents.eventId] })
    .returning({ eventId: webhookEvents.eventId });
  return inserted.length > 0;
}

export const findSubscriptionByProviderId = async (providerSubId: string) => {
  const [row] = await getDb()
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.providerSubId, providerSubId));
  return row ?? null;
};

/** Access end for one-time plans (sprint/lifetime), counted from `from`. */
export function periodEndFor(plan: PlanInfo, from = new Date()) {
  return new Date(from.getTime() + (plan.days ?? 365) * 86_400_000);
}

/* ---------------- Razorpay API calls ---------------- */

const razorpayAuth = () =>
  "Basic " +
  Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`,
  ).toString("base64");

async function razorpayPost(path: string, body: Record<string, unknown>) {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: "POST",
    headers: {
      Authorization: razorpayAuth(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => null)) as {
    id?: string;
    error?: { description?: string };
  } | null;
  if (!res.ok || !data?.id)
    throw new Error(data?.error?.description || `Razorpay ${path} failed`);
  return data;
}

/** Creates a pending subscription row + Razorpay subscription (annual plan). */
export async function createRazorpaySubscription(input: {
  userId: string;
  login: string;
  plan: PlanInfo;
}) {
  const planId = razorpayPlanId(input.plan);
  if (!planId)
    throw new Error("RAZORPAY_PLAN_ANNUAL is not configured for this plan");
  const data = await razorpayPost("/subscriptions", {
    plan_id: planId,
    quantity: 1,
    total_count: 1,
    customer_notify: 1,
    notes: { user_id: input.userId, plan_code: input.plan.code },
  });
  await upsertSubscription({
    userId: input.userId,
    provider: "razorpay",
    providerSubId: data.id!,
    planCode: input.plan.code,
    status: "pending",
  });
  return { subscriptionId: data.id!, keyId: process.env.RAZORPAY_KEY_ID! };
}

/** Creates a pending subscription row + Razorpay order (one-time plans). */
export async function createRazorpayOrder(input: {
  userId: string;
  plan: PlanInfo;
}) {
  const data = await razorpayPost("/orders", {
    amount: input.plan.inr * 100,
    currency: "INR",
    receipt: `ag_${input.userId.slice(0, 20)}_${Date.now()}`,
    notes: { user_id: input.userId, plan_code: input.plan.code },
  });
  await upsertSubscription({
    userId: input.userId,
    provider: "razorpay",
    providerSubId: data.id!,
    planCode: input.plan.code,
    status: "pending",
  });
  return {
    orderId: data.id!,
    keyId: process.env.RAZORPAY_KEY_ID!,
    amount: input.plan.inr * 100,
    currency: "INR",
  };
}

/* ---------------- Dodo checkout (optional USD path) ---------------- */

/**
 * Creates a Dodo checkout session. Shape follows Dodo's checkout-session API;
 * verify field names against the current Dodo docs before enabling in
 * production (this path stays disabled until DODO_API_KEY is set).
 */
export async function createDodoCheckout(input: {
  userId: string;
  login: string;
  plan: PlanInfo;
  origin: string;
}) {
  const productId = dodoProductId(input.plan);
  if (!productId) throw new Error("Dodo product id is not configured");
  const res = await fetch("https://api.dodopayments.com/v1/checkout-sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.DODO_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      billing_address: { country_code: "IN" },
      customer: { name: input.login },
      product_cart: [{ product_id: productId, quantity: 1 }],
      return_url: `${input.origin}/pricing?checkout=return`,
      metadata: { user_id: input.userId, plan_code: input.plan.code },
    }),
  });
  const data = (await res.json().catch(() => null)) as {
    checkout_url?: string;
    session_id?: string;
    message?: string;
  } | null;
  if (!res.ok || !data?.checkout_url)
    throw new Error(data?.message || "Dodo checkout creation failed");
  await upsertSubscription({
    userId: input.userId,
    provider: "dodo",
    providerSubId: data.session_id ?? `dodo_${Date.now()}`,
    planCode: input.plan.code,
    status: "pending",
  });
  return { checkoutUrl: data.checkout_url };
}

export { planByCode };
