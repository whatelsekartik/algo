"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import ThreeDMarqueeDemo from "@/components/3d-marquee-demo";
import { FeyCards } from "@/components/ui/fey-cards";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { Logo } from "../art";

type BillingPeriod = "monthly" | "yearly";
type PaymentMethod = "card" | "upi" | "bank";
type CheckoutStatus = "idle" | "processing" | "success";

type Plan = {
  id: string;
  name: string;
  description: string;
  monthly: number;
  yearlyMonthly: number;
  yearlyTotal: number;
  badge?: string;
  features: string[];
};

const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For trying the workspace and learning the ropes.",
    monthly: 0,
    yearlyMonthly: 0,
    yearlyTotal: 0,
    features: ["Core algorithm visualisations", "Community progress tracking", "1 workspace"],
  },
  {
    id: "pro",
    name: "Pro",
    description: "For focused interview prep and daily practice.",
    monthly: 499,
    yearlyMonthly: 399,
    yearlyTotal: 4788,
    badge: "Most popular",
    features: [
      "Everything in Starter",
      "Unlimited workspaces and drills",
      "Advanced labs, revision and analytics",
      "Priority new-problem drops",
    ],
  },
  {
    id: "team",
    name: "Team",
    description: "For classes, bootcamps and study groups.",
    monthly: 1499,
    yearlyMonthly: 1199,
    yearlyTotal: 14388,
    features: [
      "Everything in Pro",
      "Shared team boards and rooms",
      "Admin controls and member invites",
      "Team progress reports",
    ],
  },
];

const banks = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank"];
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-950 shadow-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white/60";
const labelClass = "block text-sm font-medium text-neutral-800 dark:text-neutral-100";
const helperClass = "mt-1.5 text-xs text-neutral-500 dark:text-neutral-400";
const errorClass = "mt-1.5 text-xs font-medium text-red-600 dark:text-red-400";

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export default function PaymentsPage() {
  const [light, setLight] = useState(false);
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState("pro");
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [status, setStatus] = useState<CheckoutStatus>("idle");
  const [orderId, setOrderId] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
    upiId: "",
    bank: banks[0],
  });

  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId) ?? plans[1];
  const subtotal = period === "monthly" ? selectedPlan.monthly : selectedPlan.yearlyTotal;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;
  const cardLast4 = form.cardNumber.replace(/\D/g, "").slice(-4);

  const paymentDetail = useMemo(() => {
    if (method === "upi") return form.upiId || "UPI";
    if (method === "bank") return form.bank;
    return cardLast4 ? `Card ending ${cardLast4}` : "Card";
  }, [cardLast4, form.bank, form.upiId, method]);

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    if (status === "success") setStatus("idle");
  }

  function validate() {
    const nextErrors: Partial<Record<string, string>> = {};

    if (form.name.trim().length < 2) nextErrors.name = "Enter the name shown on the payment account.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address for receipts and account access.";
    }

    if (total > 0 && method === "card") {
      const digits = form.cardNumber.replace(/\D/g, "");
      if (digits.length < 15 || digits.length > 16) nextErrors.cardNumber = "Enter a valid 15 or 16 digit card number.";
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry)) {
        nextErrors.expiry = "Use MM/YY format.";
      } else {
        const [month, year] = form.expiry.split("/").map(Number);
        const expires = new Date(2000 + year, month, 0, 23, 59, 59);
        if (expires < new Date()) nextErrors.expiry = "This card has expired.";
      }
      if (!/^\d{3,4}$/.test(form.cvc)) nextErrors.cvc = "Enter the 3 or 4 digit security code.";
    }

    if (total > 0 && method === "upi" && !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(form.upiId.trim())) {
      nextErrors.upiId = "Enter a valid UPI ID, for example name@okbank.";
    }
    if (total > 0 && method === "bank" && !form.bank) nextErrors.bank = "Choose your bank to continue.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "processing" || !validate()) return;

    setStatus("processing");
    window.setTimeout(() => {
      setOrderId(`AG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
      setStatus("success");
    }, 900);
  }

  function resetDemo() {
    setStatus("idle");
    setOrderId("");
    setErrors({});
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className={light ? "app light" : "app dark"} style={{ overflow: "clip" }}>
        <div className="min-h-screen bg-neutral-50 pt-16 text-neutral-950 dark:bg-black dark:text-white">
          <header className="fixed inset-x-0 top-0 z-[100] border-b border-neutral-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-black/85">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
              <Link href="/" className="flex items-center gap-2.5 text-base font-bold tracking-tight text-neutral-950 dark:text-white">
                <span className="inline-flex [&_svg]:size-7" aria-hidden="true">
                  <Logo />
                </span>
                Algoground <span className="font-medium text-neutral-500 dark:text-neutral-400">/ Payments</span>
              </Link>
              <div className="flex items-center gap-3">
                <a href="#checkout" className="hidden text-sm font-medium text-neutral-600 transition hover:text-neutral-950 sm:inline-flex dark:text-neutral-300 dark:hover:text-white">
                  Checkout
                </a>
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
                  Upgrade your workspace, invite your team and keep every receipt in one place. This demo checkout uses the
                  tilted 3D-marquee look, morphing personalised SVG controls and fanning Fey cards from Aceternity UI.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#checkout" className="inline-flex items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200">
                    Start checkout
                  </a>
                  <a href="#plans" className="inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white/70 px-6 py-3 text-sm font-semibold text-neutral-900 transition hover:border-neutral-950 dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:border-white">
                    Compare plans
                  </a>
                </div>
                <dl className="mt-10 grid max-w-xl grid-cols-3 gap-4 text-sm">
                  <div>
                    <dt className="text-neutral-500 dark:text-neutral-400">Uptime</dt>
                    <dd className="mt-1 font-semibold text-neutral-950 dark:text-white">99.99%</dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500 dark:text-neutral-400">Methods</dt>
                    <dd className="mt-1 font-semibold text-neutral-950 dark:text-white">Cards · UPI · Banks</dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500 dark:text-neutral-400">Setup</dt>
                    <dd className="mt-1 font-semibold text-neutral-950 dark:text-white">Under 2 minutes</dd>
                  </div>
                </dl>
              </div>

              <div className="overflow-hidden rounded-[2rem] border border-neutral-200 bg-white shadow-2xl shadow-neutral-950/10 dark:border-white/10 dark:bg-neutral-950 dark:shadow-black/40">
                <div className="relative flex min-h-[320px] items-center justify-center bg-neutral-950 text-white">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.22),transparent_34%),linear-gradient(135deg,#111827,#000000_55%,#052e22)]" />
                  <div className="relative text-center">
                    <SvgPathMorphing size={72} strokeWidth={2} />
                    <p className="mx-auto mt-5 max-w-[260px] text-sm leading-6 text-neutral-300">
                      The tour control above is the personalised SVG path morph: two pause bars spring into a play triangle.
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
                    <div key={label} className="rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
                      <p className="m-0 text-sm font-bold text-neutral-950 dark:text-white">{value}</p>
                      <p className="mt-1 mb-0 text-xs text-neutral-500 dark:text-neutral-400">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="marquee-heading">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase dark:text-neutral-400">Living algorithm wall</p>
                <h2 id="marquee-heading" className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 md:text-5xl dark:text-white">
                  The whole lab, in motion
                </h2>
              </div>
              <p className="m-0 max-w-md text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                The tilted wall below keeps the source 3D marquee timing and grid lines, now filled with
                Algoground&apos;s own artwork — sorting bars, graphs, trees and DP tables from the Visual Lab.
              </p>
            </div>
            <ThreeDMarqueeDemo />
          </section>

          <section id="checkout" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-8 pb-16 sm:px-6 lg:px-8" aria-labelledby="checkout-heading">
            <div className="max-w-3xl">
              <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase dark:text-neutral-400">Secure checkout</p>
              <h2 id="checkout-heading" className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 md:text-5xl dark:text-white">
                Choose a plan and pay in <span className="text-blue-600 dark:text-blue-400">one calm flow</span>
              </h2>
              <p className="mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-300">
                This is a front-end demo: no card is charged. Valid-looking details simulate a processing state and generate a
                demo order number.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-10 grid gap-8 lg:grid-cols-[1fr_400px]" noValidate>
              <div className="space-y-8">
                <section id="plans" className="scroll-mt-28 rounded-[2rem] border border-neutral-200 bg-white p-5 shadow-sm sm:p-7 dark:border-white/10 dark:bg-neutral-950" aria-labelledby="plans-heading">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 id="plans-heading" className="text-xl font-bold text-neutral-950 dark:text-white">1. Choose your plan</h3>
                      <p className="mt-1 mb-0 text-sm text-neutral-500 dark:text-neutral-400">Switch anytime. Yearly billing saves 20%.</p>
                    </div>
                    <div className="inline-flex rounded-full border border-neutral-200 bg-neutral-100 p-1 dark:border-white/10 dark:bg-white/5" aria-label="Billing period">
                      {(["monthly", "yearly"] as BillingPeriod[]).map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setPeriod(option)}
                          aria-pressed={period === option}
                          className={
                            period === option
                              ? "rounded-full bg-neutral-950 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-black"
                              : "rounded-full px-4 py-2 text-sm font-semibold text-neutral-600 transition hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                          }
                        >
                          {option === "monthly" ? "Monthly" : "Yearly −20%"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-3">
                    {plans.map((plan) => {
                      const selected = selectedPlanId === plan.id;
                      const price = period === "monthly" ? plan.monthly : plan.yearlyMonthly;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlanId(plan.id)}
                          aria-pressed={selected}
                          className={
                            selected
                              ? "flex w-full flex-col rounded-3xl border border-neutral-950 bg-neutral-50 p-5 text-left shadow-sm ring-1 ring-neutral-950 dark:border-white dark:bg-white/10 dark:ring-white"
                              : "flex w-full flex-col rounded-3xl border border-neutral-200 bg-white p-5 text-left transition hover:border-neutral-400 dark:border-white/10 dark:bg-transparent dark:hover:border-white/40"
                          }
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span className="text-sm font-bold text-neutral-950 dark:text-white">{plan.name}</span>
                            {plan.badge ? (
                              <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white">{plan.badge}</span>
                            ) : null}
                          </span>
                          <span className="mt-4 text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
                            {money.format(price)}
                            <span className="ml-1 text-sm font-medium text-neutral-500 dark:text-neutral-400">/ mo</span>
                          </span>
                          <span className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                            {price === 0 ? "Free forever" : period === "yearly" ? `Billed ${money.format(plan.yearlyTotal)} yearly` : "Billed monthly"}
                          </span>
                          <span className="mt-3 block text-sm leading-6 text-neutral-600 dark:text-neutral-300">{plan.description}</span>
                          <span className="mt-5 space-y-2">
                            {plan.features.map((feature) => (
                              <span key={feature} className="flex gap-2 text-sm text-neutral-700 dark:text-neutral-200">
                                <span aria-hidden="true" className="font-bold text-emerald-600 dark:text-emerald-400">✓</span>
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
                  <section className="rounded-[2rem] border border-emerald-200 bg-emerald-50 p-6 sm:p-8" aria-live="polite">
                    <p className="m-0 text-xs font-semibold tracking-[0.18em] text-emerald-700 uppercase">Demo payment complete</p>
                    <h3 className="mt-3 text-2xl font-bold text-emerald-950">You’re on {selectedPlan.name}.</h3>
                    <p className="mt-3 mb-0 leading-7 text-emerald-900">
                      Order <strong>{orderId}</strong> was created for <strong>{money.format(total)}</strong> using {paymentDetail}. In a
                      production build this is where your payment provider webhook would confirm the charge before access is granted.
                    </p>
                    <button
                      type="button"
                      onClick={resetDemo}
                      className="mt-6 inline-flex rounded-full bg-emerald-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
                    >
                      Try another demo payment
                    </button>
                  </section>
                ) : (
                  <section className="rounded-[2rem] border border-neutral-200 bg-white p-5 shadow-sm sm:p-7 dark:border-white/10 dark:bg-neutral-950" aria-labelledby="details-heading">
                    <h3 id="details-heading" className="text-xl font-bold text-neutral-950 dark:text-white">2. Payment details</h3>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="name" className={labelClass}>Full name</label>
                        <input id="name" name="name" autoComplete="name" value={form.name} onChange={(event) => updateField("name", event.target.value)} className={`${inputClass} mt-2`} placeholder="Asha Sharma" aria-describedby={errors.name ? "name-error" : undefined} />
                        {errors.name ? <p id="name-error" className={errorClass}>{errors.name}</p> : null}
                      </div>
                      <div>
                        <label htmlFor="email" className={labelClass}>Email for receipt</label>
                        <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} className={`${inputClass} mt-2`} placeholder="asha@example.com" aria-describedby={errors.email ? "email-error" : undefined} />
                        {errors.email ? <p id="email-error" className={errorClass}>{errors.email}</p> : null}
                      </div>
                    </div>

                    <div className="mt-7 inline-flex flex-wrap gap-2" aria-label="Payment method">
                      {([
                        ["card", "Card"],
                        ["upi", "UPI"],
                        ["bank", "Net banking"],
                      ] as [PaymentMethod, string][]).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setMethod(value)}
                          aria-pressed={method === value}
                          className={
                            method === value
                              ? "rounded-full bg-neutral-950 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-black"
                              : "rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:border-neutral-950 dark:border-white/20 dark:text-neutral-200 dark:hover:border-white"
                          }
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {method === "card" ? (
                      <div className="mt-6 grid gap-5 md:grid-cols-[1.5fr_0.7fr_0.7fr]">
                        <div>
                          <label htmlFor="cardNumber" className={labelClass}>Card number</label>
                          <input id="cardNumber" name="cardNumber" inputMode="numeric" autoComplete="cc-number" value={form.cardNumber} onChange={(event) => updateField("cardNumber", formatCardNumber(event.target.value))} className={`${inputClass} mt-2`} placeholder="4242 4242 4242 4242" aria-describedby={errors.cardNumber ? "card-error" : "card-help"} disabled={total === 0} />
                          {errors.cardNumber ? <p id="card-error" className={errorClass}>{errors.cardNumber}</p> : <p id="card-help" className={helperClass}>Demo tip: use 4242 4242 4242 4242.</p>}
                        </div>
                        <div>
                          <label htmlFor="expiry" className={labelClass}>Expiry</label>
                          <input id="expiry" name="expiry" inputMode="numeric" autoComplete="cc-exp" value={form.expiry} onChange={(event) => updateField("expiry", formatExpiry(event.target.value))} className={`${inputClass} mt-2`} placeholder="12/34" aria-describedby={errors.expiry ? "expiry-error" : undefined} disabled={total === 0} />
                          {errors.expiry ? <p id="expiry-error" className={errorClass}>{errors.expiry}</p> : null}
                        </div>
                        <div>
                          <label htmlFor="cvc" className={labelClass}>CVC</label>
                          <input id="cvc" name="cvc" inputMode="numeric" autoComplete="cc-csc" value={form.cvc} onChange={(event) => updateField("cvc", event.target.value.replace(/\D/g, "").slice(0, 4))} className={`${inputClass} mt-2`} placeholder="123" aria-describedby={errors.cvc ? "cvc-error" : undefined} disabled={total === 0} />
                          {errors.cvc ? <p id="cvc-error" className={errorClass}>{errors.cvc}</p> : null}
                        </div>
                      </div>
                    ) : method === "upi" ? (
                      <div className="mt-6 max-w-xl">
                        <label htmlFor="upiId" className={labelClass}>UPI ID</label>
                        <input id="upiId" name="upiId" autoComplete="off" value={form.upiId} onChange={(event) => updateField("upiId", event.target.value)} className={`${inputClass} mt-2`} placeholder="yourname@okbank" aria-describedby={errors.upiId ? "upi-error" : "upi-help"} disabled={total === 0} />
                        {errors.upiId ? <p id="upi-error" className={errorClass}>{errors.upiId}</p> : <p id="upi-help" className={helperClass}>A collect request would be sent to this ID in production.</p>}
                      </div>
                    ) : (
                      <div className="mt-6 max-w-xl">
                        <label htmlFor="bank" className={labelClass}>Bank</label>
                        <select id="bank" name="bank" value={form.bank} onChange={(event) => updateField("bank", event.target.value)} className={`${inputClass} mt-2`} disabled={total === 0} aria-describedby={errors.bank ? "bank-error" : undefined}>
                          {banks.map((bank) => (
                            <option key={bank} value={bank}>{bank}</option>
                          ))}
                        </select>
                        {errors.bank ? <p id="bank-error" className={errorClass}>{errors.bank}</p> : <p className={helperClass}>You would be redirected to your bank’s secure page to authorise this payment.</p>}
                      </div>
                    )}
                  </section>
                )}
              </div>

              <aside className="h-fit rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm lg:sticky lg:top-24 dark:border-white/10 dark:bg-neutral-950" aria-labelledby="summary-heading">
                <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase dark:text-neutral-400">Order summary</p>
                <h3 id="summary-heading" className="mt-2 text-2xl font-bold text-neutral-950 dark:text-white">{selectedPlan.name}</h3>
                <p className="mt-1 mb-0 text-sm text-neutral-500 dark:text-neutral-400">
                  {period === "monthly" ? "Monthly billing" : "Yearly billing"} · {paymentDetail}
                </p>

                <div className="mt-6 space-y-3 border-t border-neutral-200 pt-5 text-sm dark:border-white/10">
                  <div className="flex justify-between gap-4">
                    <span className="text-neutral-600 dark:text-neutral-300">Plan</span>
                    <span className="font-medium text-neutral-950 dark:text-white">{money.format(subtotal)}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-neutral-600 dark:text-neutral-300">GST (18%)</span>
                    <span className="font-medium text-neutral-950 dark:text-white">{money.format(tax)}</span>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-neutral-200 pt-4 text-base font-bold dark:border-white/10">
                    <span className="text-neutral-950 dark:text-white">Total today</span>
                    <span className="text-neutral-950 dark:text-white">{money.format(total)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={status === "processing" || status === "success"}
                  className="mt-6 w-full rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                >
                  {status === "processing" ? "Processing demo payment…" : total === 0 ? "Activate free plan" : `Pay ${money.format(total)}`}
                </button>
                <p className="mt-4 mb-0 text-center text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                  Demo checkout only — connect a PCI-compliant provider such as Razorpay, Stripe or PayU before taking real payments.
                </p>

                <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
                  {["Secure", "Refundable", "No ads"].map((item) => (
                    <span key={item} className="rounded-full border border-neutral-200 px-2 py-1.5 dark:border-white/10">{item}</span>
                  ))}
                </div>
              </aside>
            </form>
          </section>

          <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8" aria-labelledby="fey-heading">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
              <div>
                <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase dark:text-neutral-400">Hover the stack</p>
                <h2 id="fey-heading" className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 md:text-5xl dark:text-white">
                  One payment stack, every screen
                </h2>
              </div>
              <p className="m-0 max-w-md text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                The fanning cards below are the Aceternity FeyCards block. Hover or tap a card to reveal its active face while the
                following cards shift aside.
              </p>
            </div>
            <div className="overflow-hidden rounded-[2rem] ring-1 ring-neutral-200 dark:ring-white/10">
              <FeyCards />
            </div>
          </section>

          <section className="mx-auto grid max-w-7xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8" aria-label="Payment assurances">
            {[
              ["PCI-ready by design", "Card fields are ready to swap for provider-hosted elements, so sensitive numbers never touch your server."],
              ["Receipts without hunting", "Every successful demo order creates a reference you can map to invoices, email receipts and support tickets."],
              ["Cancel in two clicks", "Plan changes update the summary instantly, which keeps upgrades, downgrades and renewals predictable."],
            ].map(([title, body]) => (
              <article key={title} className="rounded-3xl border border-neutral-200 bg-white p-6 dark:border-white/10 dark:bg-neutral-950">
                <h3 className="text-lg font-bold text-neutral-950 dark:text-white">{title}</h3>
                <p className="mt-3 mb-0 leading-7 text-neutral-600 dark:text-neutral-300">{body}</p>
              </article>
            ))}
          </section>

          <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-center text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">Billing questions</h2>
            <div className="mt-8 space-y-3">
              {[
                ["Can I switch plans later?", "Yes. The plan selector recalculates the amount immediately; a production implementation would prorate the current cycle through your payment provider."],
                ["Which methods are supported in this demo?", "Card, UPI and net banking are represented in the UI. Real processing should be delegated to a PCI-compliant provider and confirmed with webhooks."],
                ["What happens on the free plan?", "No payment method is required. The button changes to “Activate free plan” and the demo still creates an order reference."],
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
                        aria-hidden="true"
                        className={`shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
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
              <p className="m-0">Algoground Payments — demo experience built with Aceternity UI components.</p>
              <Link href="/" className="font-medium text-neutral-800 underline-offset-4 hover:underline dark:text-neutral-100">Back to Algoground</Link>
            </div>
          </footer>
        </div>
      </main>
    </MotionConfig>
  );
}
