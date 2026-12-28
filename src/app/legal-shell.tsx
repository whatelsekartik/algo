import type { ReactNode } from "react";
import Link from "next/link";
/** Static replica of the art.tsx logo mark (the animated original is a
 * client component and cannot render in these server pages). */
function LogoMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 34 34"
      fill="none"
      aria-hidden="true"
    >
      <path d="M1 29 14 5q3-5 6 0l13 24h-8L17 13 9 29Z" fill="#ff602c" />
    </svg>
  );
}

/**
 * Shared shell for the public legal/pricing routes (/terms, /privacy,
 * /refund-policy, /contact, /pricing) — real App Router pages so payment
 * providers, search engines and users can reach them without the hash
 * router. Styled to sit next to /payments.
 */
export function LegalHeader({ crumb }: { crumb: string }) {
  return (
    <header className="fixed inset-x-0 top-0 z-[100] border-b border-neutral-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-black/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-neutral-950 dark:text-white"
        >
          <LogoMark />
          Algoground{" "}
          <span className="font-medium text-neutral-500 dark:text-neutral-400">
            / {crumb}
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-neutral-600 dark:text-neutral-300">
          <Link href="/pricing" className="hidden hover:text-neutral-950 sm:inline dark:hover:text-white">
            Pricing
          </Link>
          <Link href="/contact" className="hidden hover:text-neutral-950 sm:inline dark:hover:text-white">
            Contact
          </Link>
          <Link href="/" className="hover:text-neutral-950 dark:hover:text-white">
            Open workspace
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <main className="app">
      <LegalHeader crumb={title} />
      <div className="min-h-screen bg-neutral-50 pt-16 text-neutral-950 dark:bg-black dark:text-white">
        <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <p className="m-0 text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase">
            Algoground · {title}
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            Last updated {updated}
          </p>
          <div className="legal-body mt-8 space-y-8 text-[15px] leading-7 text-neutral-700 dark:text-neutral-300 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-neutral-950 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 dark:[&_h2]:text-white">
            {children}
          </div>
          <LegalFooter />
        </article>
      </div>
    </main>
  );
}

export function LegalFooter() {
  return (
    <footer className="mt-16 border-t border-neutral-200 pt-6 dark:border-white/10">
      <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-500 dark:text-neutral-400">
        <Link href="/terms" className="hover:underline">Terms</Link>
        <Link href="/privacy" className="hover:underline">Privacy</Link>
        <Link href="/refund-policy" className="hover:underline">Refunds</Link>
        <Link href="/pricing" className="hover:underline">Pricing</Link>
        <Link href="/contact" className="hover:underline">Contact</Link>
        <Link href="/payments" className="hover:underline">Checkout</Link>
      </nav>
      <p className="mt-4 text-xs text-neutral-400">
        Algoground — learn algorithms by tracing them. Content credits and
        open-source licenses: in-app Credits page (#credits) and
        THIRD-PARTY-NOTICES.md in the repository.
      </p>
    </footer>
  );
}
