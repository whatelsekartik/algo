"use client";

import { useState } from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import FloatingNavDemo from "@/components/floating-navbar-demo";
import PointerHighlightDemo from "@/components/pointer-highlight-demo";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";

export default function NavbarPreview() {
  const [light, toggle] = useState(false);
  return (
    <MotionConfig reducedMotion="user">
      <main
        className={light ? "app light" : "app dark"}
        style={{ overflow: "clip" }}
      >
        <div className="min-h-[200svh] bg-white dark:bg-black">
          <div className="sticky top-0">
            <form action="/#me">
              <FloatingNavDemo />
            </form>
          </div>
          <button
            type="button"
            className="fixed right-5 bottom-5 z-10 rounded-full border px-4 py-2 text-sm"
            onClick={() => toggle(!light)}
          >
            {light ? "Dark mode" : "Light mode"}
          </button>
        </div>
        <div className="mx-auto max-w-3xl space-y-16 px-6 py-28">
          <section id="components">
            <h2>Aceternity components across Algoground</h2>
            <p>
              The same pieces used throughout the site — highlighted headings
              here and on the Concept Map, morphing play/pause controls in
              every lab transport, the homepage marquee and card fan, and the
              full payments showcase.
            </p>
            <div className="mt-8 rounded-3xl border border-neutral-200 bg-white p-2 text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white">
              <PointerHighlightDemo />
            </div>
            <div className="mt-6 flex h-56 items-center justify-center rounded-3xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-black">
              <SvgPathMorphing size={72} />
            </div>
          </section>
          <section id="about">
            <h2>About Algoground</h2>
            <p>
              Step through algorithms, run code and test your understanding in
              the{" "}
              <Link href="/#algorithms" className="underline">
                Visual Lab
              </Link>
              .
            </p>
          </section>
          <section id="contact">
            <h2>Contact</h2>
            <p>
              <a
                className="underline"
                href="https://github.com/whatelsekartik/algo/issues"
              >
                Report an issue on GitHub
              </a>
            </p>
          </section>
        </div>
      </main>
    </MotionConfig>
  );
}
