"use client";

import {
  SvgPathMorphing,
  type SvgPathMorphingProps,
} from "@/components/ui/svg-path-morphing";

export default function SvgPathMorphingDemo(props: SvgPathMorphingProps) {
  return (
    <div className="flex h-dvh w-full items-center justify-center bg-white text-neutral-950 dark:bg-black dark:text-white">
      <SvgPathMorphing {...props} />
    </div>
  );
}
