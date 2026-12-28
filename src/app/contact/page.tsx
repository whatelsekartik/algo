import type { Metadata } from "next";
import { LegalShell } from "../legal-shell";

/**
 * Owner: replace these constants with the real monitored support inbox,
 * phone and registered business address before taking payments (payment
 * providers verify merchant contact details during onboarding).
 */
const SUPPORT_EMAIL = "support@algoground.in";
const SUPPORT_PHONE = "+91 00000 00000";
const BUSINESS_ADDRESS = "Algoground, Pune, Maharashtra, India";

export const metadata: Metadata = {
  title: "Contact — Algoground",
  description:
    "Support, billing questions (include your Razorpay payment id) and business enquiries for Algoground. We reply within 2 business days.",
  openGraph: {
    title: "Contact — Algoground",
    description: `Email ${SUPPORT_EMAIL} — we reply within 2 business days.`,
  },
};

export default function ContactPage() {
  return (
    <LegalShell title="Contact" updated="28 December 2026">
      <section>
        <h2>Support</h2>
        <p>
          Questions about the labs, your account or a bug? Email{" "}
          <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>
            {SUPPORT_EMAIL}
          </a>{" "}
          or call/WhatsApp {SUPPORT_PHONE}. We reply within{" "}
          <strong>2 business days</strong>.
        </p>
      </section>

      <section>
        <h2>Billing</h2>
        <p>
          For refunds, failed activations or duplicate charges (see the{" "}
          <a className="underline" href="/refund-policy">
            refund policy
          </a>
          ), email the address above with your GitHub login and the Razorpay
          payment id from your receipt so we can find the charge fast.
        </p>
      </section>

      <section>
        <h2>Business address</h2>
        <p>
          Algoground is operated from {BUSINESS_ADDRESS}. The same address
          appears on invoices and payment receipts.
        </p>
      </section>

      <section>
        <h2>Open source &amp; content credits</h2>
        <p>
          Algoground is built openly on top of other projects — the full
          per-project license credits live on the in-app Credits page
          (#credits) and in THIRD-PARTY-NOTICES.md in the repository. Spotted
          a missing credit or a licensing problem? Email us and we&rsquo;ll
          fix it promptly.
        </p>
      </section>
    </LegalShell>
  );
}
