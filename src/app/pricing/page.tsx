import type { Metadata } from "next";
import Link from "next/link";
import { PLANS, inr } from "../billing-plans";
import { LegalFooter, LegalHeader } from "../legal-shell";

export const metadata: Metadata = {
  title: "Pricing — Algoground",
  description:
    "Free forever, ₹499 Sprint (45 days), ₹1,999 Annual, ₹3,999 Founding Lifetime. Python and JavaScript run free in your browser; C++ and Java execution is a paid fair-use perk.",
  openGraph: {
    title: "Pricing — Algoground",
    description:
      "Free · ₹499 Sprint · ₹1,999 Annual · ₹3,999 Founding Lifetime. GST inclusive, 7-day cooling-off refund.",
  },
};

export default function PricingPage() {
  return (
    <main className="app">
      <LegalHeader crumb="Pricing" />
      <div className="min-h-screen bg-neutral-50 pt-16 text-neutral-950 dark:bg-black dark:text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase">
              Pricing
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              Learn the patterns.{" "}
              <span className="text-blue-600 dark:text-blue-400">
                Pay when you&rsquo;re sprinting.
              </span>
            </h1>
            <p className="mt-4 text-lg leading-8 text-neutral-600 dark:text-neutral-300">
              The workspace is free forever — every visualiser, in-browser
              Python and JavaScript execution included. Paid plans add C++/Java
              execution and prediction analytics. Prices in INR, GST inclusive,
              with a 7-day cooling-off refund.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {PLANS.map((plan) => (
              <section
                key={plan.code}
                aria-labelledby={`plan-${plan.code}`}
                className="flex flex-col rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-neutral-950"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2
                    id={`plan-${plan.code}`}
                    className="text-lg font-bold tracking-tight"
                  >
                    {plan.name}
                  </h2>
                  {plan.badge ? (
                    <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                      {plan.badge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-4 text-4xl font-bold tracking-tight">
                  {plan.inr === 0 ? "₹0" : inr(plan.inr)}
                </p>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {plan.priceNote}
                </p>
                <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                  {plan.blurb}
                </p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-2 text-sm leading-6 text-neutral-700 dark:text-neutral-200"
                    >
                      <span
                        aria-hidden="true"
                        className="font-bold text-emerald-600 dark:text-emerald-400"
                      >
                        ✓
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
                {plan.kind === "free" ? (
                  <Link
                    href="/"
                    className="mt-6 inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:border-neutral-950 dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:border-white"
                  >
                    Open the workspace
                  </Link>
                ) : (
                  <Link
                    href={`/payments?plan=${plan.code}`}
                    className="mt-6 inline-flex items-center justify-center rounded-full bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                  >
                    Get {plan.name}
                  </Link>
                )}
              </section>
            ))}
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-3">
            {[
              [
                "Why pay at all?",
                "All four languages run free in your browser. Paid plans add focused revision analytics and the other benefits listed above.",
              ],
              [
                "Refunds",
                "7-day no-questions refund on first purchases; duplicate charges and failed activations refunded in full anytime. Details in the refund policy.",
              ],
              [
                "Student-friendly",
                "The Sprint is a single ₹499 pass for a 45-day interview season — no subscription trap. Annual renews only if you let it.",
              ],
            ].map(([title, body]) => (
              <article
                key={title}
                className="rounded-3xl border border-neutral-200 bg-white p-6 dark:border-white/10 dark:bg-neutral-950"
              >
                <h3 className="text-base font-bold">{title}</h3>
                <p className="mt-2 mb-0 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                  {body}
                </p>
              </article>
            ))}
          </div>

          <div className="mx-auto max-w-5xl">
            <LegalFooter />
          </div>
        </div>
      </div>
    </main>
  );
}
