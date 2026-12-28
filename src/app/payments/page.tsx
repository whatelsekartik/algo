"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import ThreeDMarqueeDemo from "@/components/3d-marquee-demo";
import { FeyCards } from "@/components/ui/fey-cards";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { Logo } from "../art";
import { PLANS, inr, planByCode, type PlanCode } from "../billing-plans";

type CheckoutStatus = "idle" | "processing" | "success" | "error";

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_subscription_id?: string;
  razorpay_order_id?: string;
  razorpay_signature: string;
};
type RazorpayModal = {
  open: () => void;
  on: (event: string, cb: () => void) => void;
};
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayModal;

let razorpayScript: Promise<boolean> | undefined;
function loadRazorpay(): Promise<boolean> {
  if (!razorpayScript) {
    razorpayScript = new Promise((resolve) => {
      if ((window as unknown as { Razorpay?: RazorpayCtor }).Razorpay)
        return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }
  return razorpayScript;
}

function PaymentsInner() {
  const params = useSearchParams();
  const initialPlan = planByCode(params.get("plan") ?? "")?.code ?? "annual";
  const [light, setLight] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<PlanCode>(initialPlan);
  const [status, setStatus] = useState<CheckoutStatus>("idle");
  const [notice, setNotice] = useState("");
  const [paidRef, setPaidRef] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const selectedPlan =
    PLANS.find((plan) => plan.code === selectedPlanId) ?? PLANS[2];
  const total = selectedPlan.inr;

  const planSummary =
    selectedPlan.kind === "free"
      ? "Free forever"
      : selectedPlan.kind === "subscription"
        ? `${inr(selectedPlan.inr)} / year · renews until cancelled`
        : `${inr(selectedPlan.inr)} one-time`;

  async function handleCheckout() {
    if (status === "processing") return;
    setNotice("");
    if (selectedPlan.kind === "free") {
      setPaidRef("");
      setStatus("success");
      return;
    }
    setStatus("processing");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selectedPlan.code, currency: "INR" }),
      });
      const data = (await res.json().catch(() => null)) as {
        configured?: boolean;
        provider?: string;
        keyId?: string;
        subscriptionId?: string;
        orderId?: string;
        amount?: number;
        currency?: string;
        checkoutUrl?: string;
        error?: string;
      } | null;
      if (!res.ok || !data) {
        setStatus("error");
        setNotice(
          data?.configured === false
            ? "Payments are launching very soon — the Sprint and Annual plans open shortly. Email us via /contact to be first in line."
            : res.status === 401
              ? "Sign in with GitHub from the workspace first, then come back to check out."
              : (data?.error ?? "Checkout could not start. Please try again."),
        );
        return;
      }
      if (data.provider === "dodo" && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }
      if (!(await loadRazorpay())) {
        setStatus("error");
        setNotice(
          "Could not load Razorpay's secure checkout — check your connection or disable blockers, then try again.",
        );
        return;
      }
      const Razorpay = (window as unknown as { Razorpay: RazorpayCtor })
        .Razorpay;
      const modal = new Razorpay({
        key: data.keyId,
        subscription_id: data.subscriptionId,
        order_id: data.orderId,
        amount: data.amount,
        currency: data.currency ?? "INR",
        name: "Algoground",
        description: `${selectedPlan.name} — ${inr(selectedPlan.inr)}`,
        notes: { plan_code: selectedPlan.code },
        theme: { color: "#111827" },
        handler: async (response: RazorpayResponse) => {
          const verify = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const result = (await verify.json().catch(() => null)) as {
            ok?: boolean;
            error?: string;
          } | null;
          if (verify.ok && result?.ok) {
            setPaidRef(
              response.razorpay_payment_id ||
                response.razorpay_subscription_id ||
                "",
            );
            setStatus("success");
          } else {
            setStatus("error");
            setNotice(
              result?.error ??
                "Payment received but verification is pending — if access does not appear in a minute, email us with your payment id.",
            );
          }
        },
      });
      modal.on("payment.failed", () => {
        setStatus("error");
        setNotice(
          "The payment did not go through. No charge was completed — try another method.",
        );
      });
      setStatus("idle");
      modal.open();
    } catch {
      setStatus("error");
      setNotice("Something went wrong starting checkout. Please try again.");
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main
        className={light ? "app light" : "app dark"}
        style={{ overflow: "clip" }}
      >
        <div className="min-h-screen bg-neutral-50 pt-16 text-neutral-950 dark:bg-black dark:text-white">
          <header className="fixed inset-x-0 top-0 z-[100] border-b border-neutral-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-black/85">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
              <Link
                href="/"
                className="flex items-center gap-2.5 text-base font-bold tracking-tight text-neutral-950 dark:text-white"
              >
                <Logo />
                Algoground{" "}
                <span className="font-medium text-neutral-500 dark:text-neutral-400">
                  / Payments
                </span>
              </Link>
              <div className="flex items-center gap-3">
                <a
                  href="#checkout"
                  className="hidden text-sm font-medium text-neutral-600 transition hover:text-neutral-950 sm:inline-flex dark:text-neutral-300 dark:hover:text-white"
                >
                  Checkout
                </a>
                <Link
                  href="/pricing"
                  className="hidden text-sm font-medium text-neutral-600 transition hover:text-neutral-950 sm:inline-flex dark:text-neutral-300 dark:hover:text-white"
                >
                  Pricing
                </Link>
                <button
                  type="button"
                  onClick={() => setLight((current) => !current)}
                  className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 transition hover:border-neutral-950 dark:border-white/20 dark:text-neutral-100 dark:hover:border-white"
                  aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
                >
                  {light ? "Dark mode" : "Light mode"}
                </button>
              </div>
            </div>
          </header>

          <section className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(37,99,235,0.14),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.10),transparent_38%)]" />
            <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pt-16 pb-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:pt-24">
              <div>
                <p className="m-0 inline-flex rounded-full border border-neutral-300 bg-white/70 px-3 py-1 text-xs font-semibold tracking-wide text-neutral-700 uppercase dark:border-white/15 dark:bg-white/5 dark:text-neutral-200">
                  Algoground billing
                </p>
                <h1 className="mt-6 max-w-3xl text-[clamp(2.1rem,7.5vw,4.5rem)] leading-[1.05] font-bold tracking-tight text-neutral-950 dark:text-white">
                  Payments for serious learning,{" "}
                  <PointerHighlight containerClassName="inline-block align-baseline">
                    <span>without the friction.</span>
                  </PointerHighlight>
                </h1>
                <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-600 dark:text-neutral-300">
                  Upgrade your workspace and keep every receipt in one place.
                  Cards, UPI and net banking run on Razorpay&rsquo;s hosted
                  checkout — your payment details never touch our servers, and
                  access activates the moment the payment verifies.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="#checkout"
                    className="inline-flex items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                  >
                    Start checkout
                  </a>
                  <Link
                    href="/pricing"
                    className="inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white/70 px-6 py-3 text-sm font-semibold text-neutral-900 transition hover:border-neutral-950 dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:border-white"
                  >
                    Compare plans
                  </Link>
                </div>
                <dl className="mt-10 grid max-w-xl grid-cols-3 gap-4 text-sm">
                  <div>
                    <dt className="text-neutral-500 dark:text-neutral-400">
                      Refunds
                    </dt>
                    <dd className="mt-1 font-semibold text-neutral-950 dark:text-white">
                      7-day cooling-off
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500 dark:text-neutral-400">
                      Methods
                    </dt>
                    <dd className="mt-1 font-semibold text-neutral-950 dark:text-white">
                      Cards · UPI · Banks
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500 dark:text-neutral-400">
                      Setup
                    </dt>
                    <dd className="mt-1 font-semibold text-neutral-950 dark:text-white">
                      Under 2 minutes
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="overflow-hidden rounded-[2rem] border border-neutral-200 bg-white shadow-2xl shadow-neutral-950/10 dark:border-white/10 dark:bg-neutral-950 dark:shadow-black/40">
                <div className="relative flex min-h-[320px] items-center justify-center bg-neutral-950 text-white">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.22),transparent_34%),linear-gradient(135deg,#111827,#000000_55%,#052e22)]" />
                  <div className="relative text-center">
                    <SvgPathMorphing size={72} strokeWidth={2} />
                    <p className="mx-auto mt-5 max-w-[260px] text-sm leading-6 text-neutral-300">
                      The tour control above is the personalised SVG path
                      morph: two pause bars spring into a play triangle.
                    </p>
                  </div>
                  <span className="absolute top-4 left-4 rounded-full border border-white/20 px-3 py-1 text-xs font-medium text-white/80">
                    Checkout tour
                  </span>
                  <span className="absolute right-4 bottom-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-black">
                    0:45
                  </span>
                </div>
                <div className="grid gap-4 p-5 sm:grid-cols-3">
                  {[
                    ["256-bit", "encrypted checkout"],
                    ["PCI-ready", "tokenised cards"],
                    ["Instant", "receipts and access"],
                  ].map(([value, label]) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-neutral-200 p-4 dark:border-white/10"
                    >
                      <p className="m-0 text-sm font-bold text-neutral-950 dark:text-white">
                        {value}
                      </p>
                      <p className="mt-1 mb-0 text-xs text-neutral-500 dark:text-neutral-400">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section
            className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
            aria-labelledby="marquee-heading"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase dark:text-neutral-400">
                  Living algorithm wall
                </p>
                <h2
                  id="marquee-heading"
                  className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 md:text-5xl dark:text-white"
                >
                  The whole lab, in motion
                </h2>
              </div>
              <p className="m-0 max-w-md text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                The tilted wall below keeps the source 3D marquee timing and
                grid lines, now filled with Algoground&rsquo;s own artwork —
                sorting bars, graphs, trees and DP tables from the Visual Lab.
              </p>
            </div>
            <ThreeDMarqueeDemo />
          </section>

          <section
            id="checkout"
            className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-8 pb-16 sm:px-6 lg:px-8"
            aria-labelledby="checkout-heading"
          >
            <div className="max-w-3xl">
              <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase dark:text-neutral-400">
                Secure checkout
              </p>
              <h2
                id="checkout-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 md:text-5xl dark:text-white"
              >
                Choose a plan and pay in{" "}
                <span className="text-blue-600 dark:text-blue-400">
                  one calm flow
                </span>
              </h2>
              <p className="mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-300">
                Sign in with GitHub, pick a plan, and pay on Razorpay&rsquo;s
                hosted checkout. Prices are GST inclusive; the 7-day
                cooling-off refund applies to first purchases.
              </p>
            </div>

            <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_400px]">
              <div className="space-y-8">
                <section
                  id="plans"
                  className="scroll-mt-28 rounded-[2rem] border border-neutral-200 bg-white p-5 shadow-sm sm:p-7 dark:border-white/10 dark:bg-neutral-950"
                  aria-labelledby="plans-heading"
                >
                  <h3
                    id="plans-heading"
                    className="text-xl font-bold text-neutral-950 dark:text-white"
                  >
                    1. Choose your plan
                  </h3>
                  <p className="mt-1 mb-0 text-sm text-neutral-500 dark:text-neutral-400">
                    Sprint and Lifetime are one-time payments; Annual renews
                    until cancelled. See{" "}
                    <Link href="/pricing" className="underline">
                      pricing
                    </Link>{" "}
                    for details.
                  </p>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {PLANS.map((plan) => {
                      const selected = selectedPlanId === plan.code;
                      return (
                        <button
                          key={plan.code}
                          type="button"
                          onClick={() => {
                            setSelectedPlanId(plan.code);
                            if (status === "success") setStatus("idle");
                          }}
                          aria-pressed={selected}
                          className={
                            selected
                              ? "flex w-full flex-col rounded-3xl border border-neutral-950 bg-neutral-50 p-5 text-left shadow-sm ring-1 ring-neutral-950 dark:border-white dark:bg-white/10 dark:ring-white"
                              : "flex w-full flex-col rounded-3xl border border-neutral-200 bg-white p-5 text-left transition hover:border-neutral-400 dark:border-white/10 dark:bg-transparent dark:hover:border-white/40"
                          }
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span className="text-sm font-bold text-neutral-950 dark:text-white">
                              {plan.name}
                            </span>
                            {plan.badge ? (
                              <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                                {plan.badge}
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-4 text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
                            {plan.inr === 0 ? "₹0" : inr(plan.inr)}
                            <span className="ml-1 text-sm font-medium text-neutral-500 dark:text-neutral-400">
                              {plan.kind === "subscription"
                                ? "/ year"
                                : plan.kind === "one-time"
                                  ? "one-time"
                                  : ""}
                            </span>
                          </span>
                          <span className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                            {plan.priceNote}
                          </span>
                          <span className="mt-3 block text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                            {plan.blurb}
                          </span>
                          <span className="mt-5 space-y-2">
                            {plan.features.map((feature) => (
                              <span
                                key={feature}
                                className="flex gap-2 text-sm text-neutral-700 dark:text-neutral-200"
                              >
                                <span
                                  aria-hidden="true"
                                  className="font-bold text-emerald-600 dark:text-emerald-400"
                                >
                                  ✓
                                </span>
                                {feature}
                              </span>
                            ))}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {status === "success" ? (
                  <section
                    className="rounded-[2rem] border border-emerald-200 bg-emerald-50 p-6 sm:p-8"
                    aria-live="polite"
                  >
                    <p className="m-0 text-xs font-semibold tracking-[0.18em] text-emerald-700 uppercase">
                      {selectedPlan.kind === "free"
                        ? "Free plan"
                        : "Payment confirmed"}
                    </p>
                    <h3 className="mt-3 text-2xl font-bold text-emerald-950">
                      You&rsquo;re on {selectedPlan.name}.
                    </h3>
                    <p className="mt-3 mb-0 leading-7 text-emerald-900">
                      {selectedPlan.kind === "free" ? (
                        <>
                          No payment needed — the full workspace is open.
                          Head back and keep tracing.
                        </>
                      ) : (
                        <>
                          {inr(total)} paid via Razorpay
                          {paidRef ? (
                            <>
                              {" "}
                              · reference <strong>{paidRef}</strong>
                            </>
                          ) : null}
                          . Your receipt is on its way by email, and Pro
                          access is active on your account now.
                        </>
                      )}
                    </p>
                    <Link
                      href="/"
                      className="mt-6 inline-flex rounded-full bg-emerald-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
                    >
                      Open the workspace
                    </Link>
                  </section>
                ) : (
                  <section
                    className="rounded-[2rem] border border-neutral-200 bg-white p-5 shadow-sm sm:p-7 dark:border-white/10 dark:bg-neutral-950"
                    aria-labelledby="details-heading"
                  >
                    <h3
                      id="details-heading"
                      className="text-xl font-bold text-neutral-950 dark:text-white"
                    >
                      2. Pay securely with Razorpay
                    </h3>
                    <p className="mt-3 mb-0 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                      Card, UPI and net-banking details are entered on
                      Razorpay&rsquo;s PCI-compliant hosted checkout — they
                      never touch our servers. You&rsquo;ll need to be signed
                      in with GitHub so the plan attaches to your account.
                    </p>
                    {notice ? (
                      <p
                        role="alert"
                        className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
                      >
                        {notice}
                      </p>
                    ) : null}
                  </section>
                )}
              </div>

              <aside
                className="h-fit rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm lg:sticky lg:top-24 dark:border-white/10 dark:bg-neutral-950"
                aria-labelledby="summary-heading"
              >
                <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase dark:text-neutral-400">
                  Order summary
                </p>
                <h3
                  id="summary-heading"
                  className="mt-2 text-2xl font-bold text-neutral-950 dark:text-white"
                >
                  {selectedPlan.name}
                </h3>
                <p className="mt-1 mb-0 text-sm text-neutral-500 dark:text-neutral-400">
                  {planSummary}
                </p>

                <div className="mt-6 space-y-3 border-t border-neutral-200 pt-5 text-sm dark:border-white/10">
                  <div className="flex justify-between gap-4">
                    <span className="text-neutral-600 dark:text-neutral-300">
                      Plan
                    </span>
                    <span className="font-medium text-neutral-950 dark:text-white">
                      {inr(selectedPlan.inr)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-neutral-600 dark:text-neutral-300">
                      GST
                    </span>
                    <span className="font-medium text-neutral-950 dark:text-white">
                      Included
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-neutral-200 pt-4 text-base font-bold dark:border-white/10">
                    <span className="text-neutral-950 dark:text-white">
                      Total today
                    </span>
                    <span className="text-neutral-950 dark:text-white">
                      {inr(total)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={status === "processing" || status === "success"}
                  className="mt-6 w-full rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                >
                  {status === "processing"
                    ? "Starting secure checkout…"
                    : selectedPlan.kind === "free"
                      ? "Use the free plan"
                      : `Pay ${inr(total)} securely`}
                </button>
                <p className="mt-4 mb-0 text-center text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                  7-day cooling-off refund on first purchases. See the{" "}
                  <Link href="/refund-policy" className="underline">
                    refund policy
                  </Link>
                  .
                </p>

                <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
                  {["Secure", "Refundable", "No ads"].map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-neutral-200 px-2 py-1.5 dark:border-white/10"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </aside>
            </div>
          </section>

          <section
            className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8"
            aria-labelledby="fey-heading"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
              <div>
                <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase dark:text-neutral-400">
                  Hover the stack
                </p>
                <h2
                  id="fey-heading"
                  className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 md:text-5xl dark:text-white"
                >
                  One payment stack, every screen
                </h2>
              </div>
              <p className="m-0 max-w-md text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                The fanning cards below are the Aceternity FeyCards block.
                Hover or tap a card to reveal its active face while the
                following cards shift aside.
              </p>
            </div>
            <div className="overflow-hidden rounded-[2rem] ring-1 ring-neutral-200 dark:ring-white/10">
              <FeyCards />
            </div>
          </section>

          <section
            className="mx-auto grid max-w-7xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8"
            aria-label="Payment assurances"
          >
            {[
              [
                "PCI-ready by design",
                "Card fields live on Razorpay's hosted checkout, so sensitive numbers never touch our server.",
              ],
              [
                "Receipts without hunting",
                "Razorpay emails your receipt instantly, and your subscription reference maps to support any time you need it.",
              ],
              [
                "Cancel in two clicks",
                "Annual renewals stop at the end of the paid period when you cancel, and first purchases carry the 7-day cooling-off refund.",
              ],
            ].map(([title, body]) => (
              <article
                key={title}
                className="rounded-3xl border border-neutral-200 bg-white p-6 dark:border-white/10 dark:bg-neutral-950"
              >
                <h3 className="text-lg font-bold text-neutral-950 dark:text-white">
                  {title}
                </h3>
                <p className="mt-3 mb-0 leading-7 text-neutral-600 dark:text-neutral-300">
                  {body}
                </p>
              </article>
            ))}
          </section>

          <section
            className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8"
            aria-labelledby="faq-heading"
          >
            <h2
              id="faq-heading"
              className="text-center text-3xl font-bold tracking-tight text-neutral-950 dark:text-white"
            >
              Billing questions
            </h2>
            <div className="mt-8 space-y-3">
              {[
                [
                  "Can I switch plans later?",
                  "Yes — upgrades apply immediately. Annual renewals can be cancelled any time before they renew; Sprint and Lifetime are one-time passes that simply run their course.",
                ],
                [
                  "Which payment methods are supported?",
                  "Cards, UPI and net banking through Razorpay's hosted checkout in INR. USD checkout via Dodo is enabled only where shown at checkout.",
                ],
                [
                  "What happens on the free plan?",
                  "Everything core is free forever — visualisers, pattern packs, and Python/JavaScript execution in your browser. No card needed.",
                ],
                [
                  "What if I change my mind?",
                  "First purchases carry a 7-day cooling-off refund, and duplicate charges or failed activations are refunded in full anytime. See the refund policy for timelines.",
                ],
              ].map(([question, answer], i) => {
                const open = openFaq === i;
                return (
                  <div
                    key={question}
                    className="overflow-hidden rounded-3xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-950"
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`faq-panel-${i}`}
                      onClick={() => setOpenFaq(open ? -1 : i)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold text-neutral-950 dark:text-white"
                    >
                      {question}
                      <ChevronDown
                        size={18}
                        className={
                          open
                            ? "shrink-0 rotate-180 transition-transform"
                            : "shrink-0 transition-transform"
                        }
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          key="panel"
                          id={`faq-panel-${i}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <p className="m-0 px-6 pb-6 leading-7 text-neutral-600 dark:text-neutral-300">
                            {answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          <footer className="border-t border-neutral-200 py-8 dark:border-white/10">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-sm text-neutral-500 sm:px-6 lg:px-8 dark:text-neutral-400">
              <p className="m-0">
                Algoground Payments — Razorpay hosted checkout ·{" "}
                <Link href="/terms" className="underline-offset-4 hover:underline">
                  Terms
                </Link>{" "}
                ·{" "}
                <Link href="/privacy" className="underline-offset-4 hover:underline">
                  Privacy
                </Link>{" "}
                ·{" "}
                <Link href="/refund-policy" className="underline-offset-4 hover:underline">
                  Refunds
                </Link>
              </p>
              <Link
                href="/"
                className="font-medium text-neutral-800 underline-offset-4 hover:underline dark:text-neutral-100"
              >
                Back to Algoground
              </Link>
            </div>
          </footer>
        </div>
      </main>
    </MotionConfig>
  );
}

export default function PaymentsPage() {
  return (
    <Suspense fallback={null}>
      <PaymentsInner />
    </Suspense>
  );
}
