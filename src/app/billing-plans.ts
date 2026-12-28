/**
 * The public plan catalog — the single source of truth for pricing copy used
 * by `/pricing`, `/payments` and the checkout API. Amounts are INR, GST
 * inclusive. Provider wiring (Razorpay plan ids, Dodo product ids) lives in
 * server env vars; see `src/db/billing.ts` and OPERATIONS.md.
 *
 *   free     — ₹0, forever: every visualizer, in-browser Python (Pyodide)
 *              and JavaScript (QuickJS) execution, revision schedule.
 *   sprint   — ₹499 one-time: 45 days of Pro for an interview sprint.
 *   annual   — ₹1,999/year subscription.
 *   lifetime — ₹3,999 one-time founding-member plan.
 * Prices are marketed exactly as listed here on /pricing.
 */

export type PlanCode = "free" | "sprint" | "annual" | "lifetime";

export type PlanInfo = {
  code: PlanCode;
  name: string;
  /** Price in INR (paise-safe integer rupees), 0 for free. GST inclusive. */
  inr: number;
  /** Short price note shown under the amount. */
  priceNote: string;
  /** One-time purchase (order) vs recurring subscription. */
  kind: "free" | "one-time" | "subscription";
  /** Access window for one-time plans, in days. */
  days?: number;
  badge?: string;
  blurb: string;
  features: string[];
};

export const PLANS: PlanInfo[] = [
  {
    code: "free",
    name: "Free",
    inr: 0,
    priceNote: "Free forever, no card",
    kind: "free",
    blurb: "Everything you need to learn the patterns properly.",
    features: [
      "All 268 studio experiments and pattern packs",
      "Python in your browser (Pyodide) + JavaScript (QuickJS)",
      "Predict-the-Next-Step, Break & Fix, races and replay",
      "Revision schedule and progress sync when signed in",
    ],
  },
  {
    code: "sprint",
    name: "Sprint",
    inr: 499,
    priceNote: "One-time · 45 days of Pro",
    kind: "one-time",
    days: 45,
    blurb: "A focused 45-day interview sprint pass.",
    features: [
      "Everything in Free",
      "C++ and Java execution (Judge0, fair-use limits)",
      "Prediction-miss analytics and targeted revision nudges",
      "Priority access to new pattern packs",
    ],
  },
  {
    code: "annual",
    name: "Annual",
    inr: 1999,
    priceNote: "Per year · cancel anytime",
    kind: "subscription",
    badge: "Most popular",
    blurb: "Pro for a full year — less than the Sprint per month of prep.",
    features: [
      "Everything in Sprint, for 12 months",
      "C++ and Java execution (Judge0, fair-use limits)",
      "Prediction-miss analytics and targeted revision nudges",
      "Founding pricing locked at renewal",
    ],
  },
  {
    code: "lifetime",
    name: "Founding Lifetime",
    inr: 3999,
    priceNote: "One-time · founding members",
    kind: "one-time",
    days: 36500,
    badge: "Founding offer",
    blurb: "Pay once while Algoground is young; Pro forever.",
    features: [
      "Everything in Annual, forever",
      "Founding-member badge and pricing lock",
      "Vote on the next pattern packs",
    ],
  },
];

export const planByCode = (code: string): PlanInfo | undefined =>
  PLANS.find((p) => p.code === code);

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
