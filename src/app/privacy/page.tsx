import type { Metadata } from "next";
import { LegalShell } from "../legal-shell";

export const metadata: Metadata = {
  title: "Privacy Policy — Algoground",
  description:
    "What Algoground collects (GitHub sign-in, learning progress, payment status metadata), why, and what we never collect — card numbers stay with the payment provider.",
  openGraph: {
    title: "Privacy Policy — Algoground",
    description:
      "Algoground collects the minimum needed to run your workspace: GitHub login, learning progress, and subscription status. No ad trackers.",
  },
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" updated="28 December 2026">
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Sign-in.</strong> When you sign in with GitHub we store your
            GitHub user id and login name. That&rsquo;s the account key — we
            don&rsquo;t store your GitHub password (GitHub handles it).
          </li>
          <li>
            <strong>Learning progress.</strong> The labs save your drafts,
            inputs, attempts, prediction outcomes and revision schedule so they
            sync across devices. Guest (signed-out) progress is tied to a random
            browser cookie instead.
          </li>
          <li>
            <strong>Subscription status.</strong> If you buy a plan we store the
            provider&rsquo;s subscription/order reference, plan code, status and
            period end. Card numbers, UPI ids and bank details are entered on
            Razorpay&rsquo;s (or Dodo&rsquo;s) hosted checkout and never reach
            our servers.
          </li>
          <li>
            <strong>Essential cookies only.</strong> A single httpOnly session
            cookie keeps you signed in. We run no advertising trackers and sell
            no data.
          </li>
        </ul>
      </section>

      <section>
        <h2>Code you run</h2>
        <p>
          Python runs locally in your browser (Pyodide, loaded from this site
          into a web worker) and JavaScript runs in a local sandbox — local
          execution does not submit code to the judge. Saved drafts may sync
          with your workspace. C++ and Java, when configured, are sent to our
          judge service (Judge0) for execution and subject to the judge
          operator’s retention policy.
        </p>
      </section>

      <section>
        <h2>Who processes data for us</h2>
        <ul>
          <li>GitHub — sign-in authentication.</li>
          <li>
            Razorpay (and Dodo where USD checkout is enabled) — payment
            processing and receipts.
          </li>
          <li>
            Our hosting and database providers — they run the servers this site
            and its database live on, under their own security terms.
          </li>
        </ul>
        <p>
          We share only what each processor needs for its job, and never sell
          personal data.
        </p>
      </section>

      <section>
        <h2>Retention and your rights</h2>
        <p>
          Account and progress data are kept while your account exists. Email{" "}
          <a className="underline" href="/contact">
            support
          </a>{" "}
          to access, correct or delete your data — we complete verified deletion
          requests within 30 days. Payment records are retained as required for
          tax and accounting law even after account deletion.
        </p>
      </section>

      <section>
        <h2>Security</h2>
        <p>
          Sessions use httpOnly, Secure (in production) cookies with hashed
          tokens server-side; traffic is encrypted over TLS; provider webhooks
          are signature-verified and processed idempotently; the code-execution
          sandbox has CPU, memory and time budgets.
        </p>
      </section>

      <section>
        <h2>Miscellaneous</h2>
        <p>
          Algoground is not directed at children under 13. We may update this
          policy — the current version always lives at this address with its
          update date. The{" "}
          <a className="underline" href="/terms">
            terms of service
          </a>{" "}
          govern use of Algoground.
        </p>
      </section>
    </LegalShell>
  );
}
