"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";

const BackgroundCubesGrid = dynamic(
  () =>
    import("@/components/ui/background-cubes-grid").then(
      (m) => m.BackgroundCubesGrid,
    ),
  { ssr: false },
);

// The registry's incident-alerting hero is replaced by Algoground's real
// content so the existing experiment and keyboard controls remain available.
export default function BackgroundCubesGridPerspectiveDemo({
  children,
  light,
  covered,
}: {
  children: ReactNode;
  light: boolean;
  covered: boolean;
}) {
  const [animated, setAnimated] = useState(false);
  const unavailable = useCallback(() => setAnimated(false), []);
  const [paused, setPaused] = useState(false);
  const glowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      setAnimated(!preference.matches && !!window.WebGL2RenderingContext);
    }
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  return (
    <div
      className="hero cubeHero"
      onPointerMove={(e) => {
        const glow = glowRef.current;
        if (!glow) return;
        const rect = e.currentTarget.getBoundingClientRect();
        glow.style.transform = `translate(${e.clientX - rect.left - 128}px, ${e.clientY - rect.top - 128}px)`;
        glow.style.opacity = "1";
      }}
      onPointerLeave={() => {
        if (glowRef.current) glowRef.current.style.opacity = "0";
      }}
    >
      <div
        className="cubeField pointer-events-none absolute inset-y-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="cubeStill" />
        {animated && (
          <BackgroundCubesGrid
            paused={covered || paused}
            onUnavailable={unavailable}
            variant="perspective"
            gridSize={96}
            waveColor="#ff6127"
            baseColor={light ? "#d3d0c8" : "#343433"}
            backgroundColor={light ? "#efeee9" : "#161615"}
            amplitude={0.65}
            glow={0.85}
          />
        )}
        <div className="cubeShade absolute inset-0" />
      </div>
      {animated && (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 size-64 rounded-full opacity-0 blur-3xl transition-[opacity,transform] duration-200 ease-out"
          style={{
            background: light
              ? "rgba(255, 97, 39, 0.16)"
              : "rgba(255, 97, 39, 0.22)",
          }}
        />
      )}
      {children}
      {animated && (
        <SvgPathMorphing
          size={18}
          strokeWidth={2.2}
          playing={!paused}
          onToggle={() => setPaused(!paused)}
          title={paused ? "Resume cube animation" : "Pause cube animation"}
          className="cubeToggle"
        />
      )}
    </div>
  );
}
