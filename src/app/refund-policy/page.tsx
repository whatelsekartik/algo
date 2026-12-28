import type { Metadata } from "next";
import { LegalShell } from "../legal-shell";

export const metadata: Metadata = {
  title: "Refund Policy — Algoground",
  description:
    "7-day no-questions refunds on first purchases, full refunds for duplicate charges and failed activations, and refunds to your source payment method within 5–7 business days.",
  openGraph: {
    title: "Refund Policy — Algoground",
    description:
      "Changed your mind within 7 days? Full refund. Duplicate charge or paid-but-not-activated? Full refund, anytime.",
  },
};

export default function RefundPolicyPage() {
  return (
    <LegalShell title="Refund Policy" updated="28 December 2026">
      <section>
        <h2>7-day cooling-off refund</h2>
        <p>
          On your <strong>first purchase</strong> of any paid plan (Sprint,
          Annual or Founding Lifetime), you can ask for a full refund within{" "}
          <strong>7 days of payment</strong> — no questions asked, whatever
          the reason. Your paid access ends when the refund is processed; the
          Free plan stays available.
        </p>
      </section>

      <section>
        <h2>Always refundable in full</h2>
        <ul>
          <li>Duplicate charges for the same purchase.</li>
          <li>
            Payments where activation failed — you paid but Pro access was
            never granted.
          </li>
          <li>
            Charges after a cancellation that we confirmed to you.
          </li>
        </ul>
        <p>
          For these, timing doesn&rsquo;t matter: report it whenever you spot
          it and we refund in full.
        </p>
      </section>

      <section>
        <h2>After the first 7 days</h2>
        <ul>
          <li>
            <strong>Annual:</strong> refunds are pro-rated for the unused
            portion of the current billing year.
          </li>
          <li>
            <strong>Sprint:</strong> refunds are pro-rated for unused days of
            the 45-day pass.
          </li>
          <li>
            <strong>Founding Lifetime:</strong> after the 7-day window,
            lifetime purchases are non-refundable except for the
            always-refundable cases above.
          </li>
        </ul>
      </section>

      <section>
        <h2>How to request</h2>
        <p>
          Email us via the{" "}
          <a className="underline" href="/contact">
            contact page
          </a>{" "}
          with your GitHub login and the Razorpay payment id from your
          receipt. We&rsquo;ll confirm eligibility by email — please contact
          us before raising a bank chargeback so we can refund you directly
          and faster.
        </p>
      </section>

      <section>
        <h2>Timing</h2>
        <p>
          Approved refunds are processed within{" "}
          <strong>5–7 business days</strong> to your original payment method.
          Your bank may take a few additional days to show the credit,
          depending on its own settlement cycle.
        </p>
      </section>
    </LegalShell>
  );
}
