"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Pause, Play } from "lucide-react";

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
    <div className="hero cubeHero">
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
            gridSize={36}
            waveColor="#ff6127"
            baseColor={light ? "#d3d0c8" : "#343433"}
            backgroundColor={light ? "#efeee9" : "#161615"}
            amplitude={0.65}
            glow={0.85}
          />
        )}
        <div className="cubeShade absolute inset-0" />
      </div>
      {children}
      {animated && (
        <button
          type="button"
          className="cubeToggle"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Resume cube animation" : "Pause cube animation"}
          title={paused ? "Resume cube animation" : "Pause cube animation"}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      )}
    </div>
  );
}
