"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  opacity: number;
  shape: "rect" | "circle";
  tilt: number;
  tiltSpeed: number;
}

const CONFETTI_COLORS = [
  "#FAFAFA", // Crisp white
  "#F5D061", // Champagne gold
  "#FBBF24", // Warm amber
  "#E4E4E7", // Silver
  "#34D399", // Emerald accent
];

export function ConfettiCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    const particleCount = Math.min(130, Math.floor((width * height) / 11000));
    const particles: Particle[] = [];

    const createBurstParticle = (originX: number, originY: number): Particle => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
      const speed = 6 + Math.random() * 11;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3,
        vy: Math.sin(angle) * speed - Math.random() * 3,
        size: 5 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.18,
        color:
          CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        opacity: 0.9 + Math.random() * 0.1,
        shape: Math.random() > 0.25 ? "rect" : "circle",
        tilt: Math.random() * Math.PI,
        tiltSpeed: 0.05 + Math.random() * 0.08,
      };
    };

    // Dual celebratory bursts from lower-left and lower-right + center-top shower
    for (let i = 0; i < particleCount; i++) {
      if (i < particleCount * 0.35) {
        particles.push(createBurstParticle(width * 0.2, height * 0.72));
      } else if (i < particleCount * 0.7) {
        particles.push(createBurstParticle(width * 0.8, height * 0.72));
      } else {
        particles.push({
          x: Math.random() * width,
          y: -20 - Math.random() * height * 0.35,
          vx: (Math.random() - 0.5) * 2.5,
          vy: 2.2 + Math.random() * 3.2,
          size: 5 + Math.random() * 6,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.14,
          color:
            CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          opacity: 0.85 + Math.random() * 0.15,
          shape: Math.random() > 0.3 ? "rect" : "circle",
          tilt: Math.random() * Math.PI,
          tiltSpeed: 0.04 + Math.random() * 0.07,
        });
      }
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14; // Gentle gravity
        p.vx *= 0.992; // Air drag
        p.rotation += p.rotationSpeed;
        p.tilt += p.tiltSpeed;

        // Subtle flutter
        p.x += Math.sin(p.tilt) * 0.45;

        if (p.y > height + 40) {
          p.opacity = Math.max(0, p.opacity - 0.05);
        }

        if (p.opacity <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "rect") {
          const scaleY = Math.cos(p.tilt);
          ctx.fillRect(
            -p.size / 2,
            (-p.size * 0.55 * scaleY) / 2,
            p.size,
            p.size * 0.55 * scaleY
          );
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none h-full w-full"
    />
  );
}
