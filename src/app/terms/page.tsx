import type { Metadata } from "next";
import { LegalShell } from "../legal-shell";

export const metadata: Metadata = {
  title: "Terms of Service — Algoground",
  description:
    "The terms for using Algoground: accounts, paid plans, acceptable use of the execution labs, and content licenses.",
  openGraph: {
    title: "Terms of Service — Algoground",
    description:
      "Accounts, subscriptions, acceptable use and content rules for Algoground.",
  },
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Service" updated="28 December 2026">
      <section>
        <h2>1. The service</h2>
        <p>
          Algoground is an interactive learning workspace for data structures
          and algorithms: visualisers, pattern labs, challenges and an
          in-browser code runner. You can use most of it without an account;
          signing in with GitHub syncs your progress across devices and is
          required for paid plans.
        </p>
      </section>

      <section>
        <h2>2. Accounts</h2>
        <p>
          You are responsible for activity under your account. Keep your
          sign-in method secure and tell us at once about unauthorised use.
          You must be able to form a binding contract to buy a paid plan; if
          you are under 18, a parent or guardian must complete the purchase.
        </p>
      </section>

      <section>
        <h2>3. Plans, billing and cancellation</h2>
        <ul>
          <li>
            <strong>Free</strong> is free forever and needs no payment method.
          </li>
          <li>
            <strong>Sprint (₹499)</strong> is a one-time 45-day Pro pass.{" "}
            <strong>Founding Lifetime (₹3,999)</strong> is a one-time purchase
            of lifetime Pro access.
          </li>
          <li>
            <strong>Annual (₹1,999/year)</strong> renews automatically until
            cancelled. Cancelling stops future renewals; access continues to
            the end of the paid period.
          </li>
          <li>
            Prices are shown in Indian rupees, inclusive of GST where stated.
            We will give at least 30 days&rsquo; notice before a price rise
            takes effect on your renewal.
          </li>
          <li>
            Payments are processed by Razorpay (and, where enabled, Dodo).
            Card and UPI details are entered on the provider&rsquo;s hosted
            checkout — they never pass through our servers.
          </li>
          <li>
            Refunds follow our{" "}
            <a className="underline" href="/refund-policy">
              refund policy
            </a>
            .
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Acceptable use</h2>
        <ul>
          <li>
            Don&rsquo;t abuse the execution labs: no cryptocurrency mining,
            denial-of-service, network scanning, or attempts to escape the
            sandbox. Python and JavaScript run locally in your browser;
            C++/Java (paid plans) run on a rate-limited judge — fair-use
            limits apply and may be adjusted to protect the service.
          </li>
          <li>
            Don&rsquo;t scrape, resell or bulk-copy Algoground&rsquo;s
            original lessons, explanations or problem packs, and don&rsquo;t
            misrepresent Algoground content as your own.
          </li>
          <li>
            Don&rsquo;t interfere with the service or other learners&rsquo;
            accounts. We may suspend or remove accounts that break these
            rules, with notice where practical.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Your code and content</h2>
        <p>
          Code you type into the labs is yours. It is executed locally in your
          browser (Python/JavaScript) or sent to the judge service for
          execution (C++/Java) solely to show you the result; we don&rsquo;t
          publish it or use it to train models. Third-party libraries and
          reference content used by Algoground remain under their own
          licenses — see the in-app Credits page and THIRD-PARTY-NOTICES.md.
          The Algoground name, logo and original lesson text are ours.
        </p>
      </section>

      <section>
        <h2>6. Availability and warranty</h2>
        <p>
          Algoground is provided &ldquo;as is&rdquo; without warranties of any
          kind. Features may change or be retired with reasonable notice.
          Interview preparation improves your odds; it cannot guarantee any
          job outcome.
        </p>
      </section>

      <section>
        <h2>7. Liability</h2>
        <p>
          To the maximum extent permitted by law, our liability arising from
          the service is limited to the amount you paid us in the 12 months
          before the claim. Nothing in these terms limits liability that
          cannot lawfully be limited.
        </p>
      </section>

      <section>
        <h2>8. Changes and governing law</h2>
        <p>
          We may update these terms; material changes will be posted here with
          a new date before they take effect. These terms are governed by the
          laws of India. Questions: see the{" "}
          <a className="underline" href="/contact">
            contact page
          </a>
          .
        </p>
      </section>
    </LegalShell>
  );
}
