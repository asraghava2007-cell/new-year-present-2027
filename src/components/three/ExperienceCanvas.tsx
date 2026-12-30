"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { ParticleField } from "./ParticleField";
import { SceneUniverse } from "./SceneUniverse";
import { SceneCountdown } from "./SceneCountdown";
import { ScenePortal } from "./ScenePortal";

export type ExperienceScene =
  | "universe"
  | "countdown"
  | "portal"
  | "surprise"
  | "final";

interface ExperienceCanvasProps {
  scene: ExperienceScene;
  isTransitioning: boolean;
  countdownValue: number;
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function ExperienceCanvas({
  scene,
  isTransitioning,
  countdownValue,
}: ExperienceCanvasProps) {
  const [webglSupported] = useState(() => detectWebGL());
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [particleCount] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? 220 : 440
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  if (!webglSupported) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#09090B]"
      >
        <div className="absolute inset-0 bg-vercel-grid" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_30%,rgba(56,189,248,0.12),transparent_70%)]" />
      </div>
    );
  }

  const isDimmed = scene === "surprise" || scene === "final";
  const shouldBurst =
    (scene === "universe" && isTransitioning) ||
    (scene === "portal" && isTransitioning);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[#09090B]"
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.15, 7.2], fov: 45, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={["#09090B"]} />
        <fog attach="fog" args={["#09090B", 8, 24]} />

        {/* Studio lighting environment for reflective chrome materials */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={4}
              color="#ffffff"
              position={[0, 5, -5]}
              scale={[12, 3, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.5}
              color="#38bdf8"
              position={[-6, 1, 2]}
              scale={[8, 2, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2}
              color="#fbbf24"
              position={[6, -1, 2]}
              scale={[8, 2, 1]}
            />
          </group>
        </Environment>

        <ambientLight intensity={0.25} />

        <ParticleField
          count={particleCount}
          burst={shouldBurst}
          dimmed={isDimmed}
          reducedMotion={reducedMotion}
        />

        {scene === "universe" && (
          <SceneUniverse
            isTransitioning={isTransitioning}
            reducedMotion={reducedMotion}
          />
        )}

        {scene === "countdown" && (
          <SceneCountdown
            currentNumber={countdownValue}
            reducedMotion={reducedMotion}
          />
        )}

        {scene === "portal" && (
          <ScenePortal
            isEntering={isTransitioning}
            reducedMotion={reducedMotion}
          />
        )}
      </Canvas>
    </div>
  );
}
