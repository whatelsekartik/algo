"use client";

import { useState } from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import FloatingNavDemo from "@/components/floating-navbar-demo";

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
