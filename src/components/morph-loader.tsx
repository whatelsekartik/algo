"use client";
import { MotionConfig, motion } from "motion/react";

/**
 * Morphing loading indicator: three bars that continuously stretch and
 * relax like the pause bars of SvgPathMorphing. Replaces the plain
 * "Loading …" fallback text used by dynamic imports.
 */
export function MorphLoader({ label }: { label?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex items-center justify-center gap-3 py-10"
        role="status"
      >
        <div className="flex h-6 items-end gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="block h-6 w-1.5 origin-bottom rounded-full bg-[var(--blue)]"
              animate={{ scaleY: [0.35, 1, 0.35] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.15,
              }}
            />
          ))}
        </div>
        {label && (
          <span className="text-sm text-[var(--muted)]">Loading {label}…</span>
        )}
      </div>
    </MotionConfig>
  );
}
