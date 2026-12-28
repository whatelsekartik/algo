import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { PLANS, planByCode } from "../src/app/billing-plans.ts";
import {
  periodEndFor,
  verifyDodoWebhookSignature,
  verifyRazorpayOrderSignature,
  verifyRazorpaySubscriptionSignature,
  verifyRazorpayWebhookSignature,
} from "../src/db/billing.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");
const hmac = (data, secret) =>
  createHmac("sha256", secret).update(data).digest("hex");

test("billing: plan catalog matches the marketed tiers", () => {
  assert.deepEqual(
    PLANS.map((p) => [p.code, p.inr, p.kind]),
    [
      ["free", 0, "free"],
      ["sprint", 499, "one-time"],
      ["annual", 1999, "subscription"],
      ["lifetime", 3999, "one-time"],
    ],
  );
  assert.equal(planByCode("sprint").days, 45);
  assert.equal(planByCode("nope"), undefined);
  const sprintEnd = periodEndFor(planByCode("sprint"), new Date("2026-01-01T00:00:00Z"));
  assert.equal(sprintEnd.toISOString().startsWith("2026-02-15"), true);
});

test("billing: Razorpay signatures verify and reject tampering", () => {
  const secret = "whsec_test";
  const subSig = hmac("pay_1|sub_2", secret);
  assert.ok(
    verifyRazorpaySubscriptionSignature({
      paymentId: "pay_1",
      subscriptionId: "sub_2",
      signature: subSig,
      secret,
    }),
  );
  assert.ok(
    !verifyRazorpaySubscriptionSignature({
      paymentId: "pay_1",
      subscriptionId: "sub_2",
      signature: hmac("pay_1|sub_X", secret),
      secret,
    }),
  );
  const orderSig = hmac("order_9|pay_1", secret);
  assert.ok(
    verifyRazorpayOrderSignature({
      orderId: "order_9",
      paymentId: "pay_1",
      signature: orderSig,
      secret,
    }),
  );
  assert.ok(
    !verifyRazorpayOrderSignature({
      orderId: "order_9",
      paymentId: "pay_1",
      signature: subSig,
      secret,
    }),
  );
  // No secret configured -> never verifies (fail closed).
  assert.ok(
    !verifyRazorpaySubscriptionSignature({
      paymentId: "pay_1",
      subscriptionId: "sub_2",
      signature: subSig,
      secret: "",
    }),
  );
});

test("billing: webhook signatures verify over the raw body", () => {
  const body = JSON.stringify({ event: "subscription.activated" });
  const secret = "hook_secret";
  assert.ok(verifyRazorpayWebhookSignature(body, hmac(body, secret), secret));
  assert.ok(!verifyRazorpayWebhookSignature(body + " ", hmac(body, secret), secret));
  assert.ok(!verifyRazorpayWebhookSignature(body, null, secret));

  const dodoSig = createHmac("sha256", secret)
    .update(`evt_1.1735689600.${body}`)
    .digest("base64");
  assert.ok(
    verifyDodoWebhookSignature({
      rawBody: body,
      id: "evt_1",
      timestamp: "1735689600",
      signatureHeader: `v1,${dodoSig}`,
      secret,
    }),
  );
  assert.ok(
    !verifyDodoWebhookSignature({
      rawBody: body,
      id: "evt_1",
      timestamp: "1735689600",
      signatureHeader: "v1,AAAA",
      secret,
    }),
  );
});

test("billing: migration 0002 creates subscriptions and webhook_events", () => {
  const sql = read("migrations/0002_billing.sql");
  for (const s of [
    "CREATE TABLE IF NOT EXISTS subscriptions",
    "provider_sub_id",
    "plan_code",
    "current_period_end",
    "CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_provider_sub",
    "CREATE TABLE IF NOT EXISTS webhook_events",
    "event_id text PRIMARY KEY",
    "REFERENCES profiles(id)",
  ])
    assert.ok(sql.includes(s), `migration missing: ${s}`);
  const schema = read("src/db/schema.ts");
  assert.ok(schema.includes('pgTable(\n  "subscriptions"') || schema.includes('"subscriptions"'));
  assert.ok(schema.includes('"webhook_events"'));
  assert.ok(schema.includes("uniqueIndex"));
});

test("billing: routes exist, are session/signature gated and fail closed", () => {
  for (const rel of [
    "src/app/api/checkout/route.ts",
    "src/app/api/razorpay/subscribe/route.ts",
    "src/app/api/razorpay/verify/route.ts",
    "src/app/api/webhooks/razorpay/route.ts",
    "src/app/api/webhooks/dodo/route.ts",
  ])
    assert.ok(existsSync(path.join(root, rel)), `${rel} missing`);
  const checkout = read("src/app/api/checkout/route.ts");
  assert.ok(checkout.includes("session()"), "checkout must require sign-in");
  assert.ok(checkout.includes("configured: false"), "checkout must fail closed when unconfigured");
  const razorpayHook = read("src/app/api/webhooks/razorpay/route.ts");
  assert.ok(razorpayHook.includes("verifyRazorpayWebhookSignature"));
  assert.ok(razorpayHook.includes("claimWebhookEvent"), "webhooks must be idempotent");
  const dodoHook = read("src/app/api/webhooks/dodo/route.ts");
  assert.ok(dodoHook.includes("verifyDodoWebhookSignature"));
  const verify = read("src/app/api/razorpay/verify/route.ts");
  assert.ok(verify.includes("verifyRazorpaySubscriptionSignature"));
  assert.ok(verify.includes("verifyRazorpayOrderSignature"));
});

test("billing: legal and pricing pages exist; mock tiers are gone", () => {
  for (const rel of [
    "src/app/terms/page.tsx",
    "src/app/privacy/page.tsx",
    "src/app/refund-policy/page.tsx",
    "src/app/contact/page.tsx",
    "src/app/pricing/page.tsx",
  ]) {
    assert.ok(existsSync(path.join(root, rel)), `${rel} missing`);
    assert.ok(read(rel).includes("metadata"), `${rel} should export metadata`);
  }
  const payments = read("src/app/payments/page.tsx");
  for (const gone of [
    "Processing demo payment",
    '"starter"',
    '"team"',
    "This is a front-end demo",
    "yearlyTotal",
  ])
    assert.ok(!payments.includes(gone), `payments page still contains mock: ${gone}`);
  assert.ok(payments.includes("/api/checkout"), "payments must call the real checkout API");
  assert.ok(payments.includes("/api/razorpay/verify"), "payments must verify via the API");
  const pricing = read("src/app/pricing/page.tsx");
  assert.ok(pricing.includes("PLANS"), "pricing page must render the shared catalog");
});

test("prediction: misses persist to learning entries and history", () => {
  const player = read("src/app/studio/player.tsx");
  assert.ok(player.includes("onPredict"), "Player should expose onPredict");
  assert.ok(player.includes("attempted.current.add(p)"), "first prediction per step only");
  const studio = read("src/app/studio/studio.tsx");
  assert.ok(studio.includes('save("prediction-" + item.id'), "Studio should save prediction outcomes");
  const work = read("src/app/api/work/route.ts");
  assert.ok(work.includes('item.startsWith("prediction-")'), "work API must accept prediction items");
  assert.ok(work.includes('kind === "prediction" && value === "miss"'), "misses must enter history");
});
