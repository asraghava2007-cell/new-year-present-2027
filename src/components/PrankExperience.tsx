"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, RotateCw } from "lucide-react";
import {
  YouTubePrankPlayer,
  loadYouTubeIframeAPI,
} from "./YouTubePrankPlayer";
import { CelebrationOverlay } from "./CelebrationOverlay";

type ExperienceStage = "landing" | "video";

const CELEBRATION_DURATION_MS = 5000;

export function PrankExperience() {
  const [stage, setStage] = useState<ExperienceStage>("landing");
  const [showCelebration, setShowCelebration] = useState(false);
  const [hasCelebrated, setHasCelebrated] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const celebrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Preload YouTube IFrame API on mount so playback initializes immediately on click
  useEffect(() => {
    loadYouTubeIframeAPI();
  }, []);

  const clearCelebrationTimer = useCallback(() => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearCelebrationTimer();
    };
  }, [clearCelebrationTimer]);

  const handleGetStarted = () => {
    clearCelebrationTimer();
    setShowCelebration(false);
    setHasCelebrated(false);
    setSessionKey((prev) => prev + 1);
    setStage("video");
  };

  // Triggered strictly when the YouTube IFrame Player API confirms PLAYING state
  const handlePlaybackStarted = useCallback(() => {
    if (hasCelebrated) return;
    setHasCelebrated(true);
    setShowCelebration(true);

    clearCelebrationTimer();
    celebrationTimerRef.current = setTimeout(() => {
      setShowCelebration(false);
    }, CELEBRATION_DURATION_MS);
  }, [hasCelebrated, clearCelebrationTimer]);

  const handleRestart = () => {
    clearCelebrationTimer();
    setShowCelebration(false);
    setHasCelebrated(false);
    setStage("landing");
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#09090B] text-zinc-50">
      {/* Subtle Vercel-inspired ambient radial glow + hairline grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-vercel-grid"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(255,255,255,0.06),transparent_70%)]"
      />

      {/* Full-screen New Year Celebration Overlay (triggered on YT PLAYING state) */}
      <CelebrationOverlay visible={showCelebration} />

      {/* Top Navigation */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-8">
        <button
          type="button"
          onClick={handleRestart}
          className="group flex cursor-pointer items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#09090B] rounded-md"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/[0.04] font-mono text-xs font-semibold text-white transition-colors group-hover:border-white/30 group-hover:bg-white/[0.08]">
            27
          </span>
          <span className="text-base font-semibold tracking-tight text-white">
            2027
          </span>
        </button>

        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.16em] text-zinc-400">
          NEW YEAR SPECIAL
        </span>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-8">
        <AnimatePresence mode="wait">
          {stage === "landing" ? (
            <motion.section
              key="landing-stage"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex w-full max-w-3xl flex-col items-center text-center"
            >
              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-6xl md:text-[64px] md:leading-[1.08]"
              >
                Something special awaits you.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg"
              >
                A new year. A new beginning. An unexpected surprise.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="mt-10"
              >
                <motion.button
                  type="button"
                  onClick={handleGetStarted}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative inline-flex cursor-pointer items-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-semibold tracking-wide text-zinc-950 shadow-[0_0_40px_-8px_rgba(255,255,255,0.35)] transition-all duration-200 hover:bg-zinc-100 hover:shadow-[0_0_50px_-6px_rgba(255,255,255,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#09090B]"
                >
                  <span>GET STARTED</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>
              </motion.div>
            </motion.section>
          ) : (
            <motion.section
              key="video-stage"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex w-full max-w-4xl flex-col items-center"
            >
              {/* Video Player */}
              <YouTubePrankPlayer
                key={sessionKey}
                onPlaybackStarted={handlePlaybackStarted}
              />

              {/* Final Message Below Video */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="mt-10 flex w-full max-w-2xl flex-col items-center rounded-2xl border border-white/[0.08] bg-white/[0.02] px-6 py-8 text-center backdrop-blur-sm sm:px-10 sm:py-10"
              >
                <h2 className="bg-gradient-to-b from-white to-zinc-300 bg-clip-text text-2xl font-semibold tracking-tight text-transparent sm:text-3xl">
                  CONGRATULATIONS!
                </h2>

                <p className="mt-3 text-base font-medium text-zinc-200 sm:text-lg">
                  You have officially been Rickrolled on the first day of 2027.
                </p>

                <p className="mt-2 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
                  May your New Year be full of happiness, success, and unexpected pranks.
                </p>

                <motion.button
                  type="button"
                  onClick={handleRestart}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="group mt-7 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3 text-xs font-semibold tracking-[0.12em] text-zinc-100 transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
                >
                  <span>RICKROLL AGAIN</span>
                  <RotateCw
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180"
                    aria-hidden="true"
                  />
                </motion.button>
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative z-20 mx-auto w-full max-w-6xl px-6 py-6 text-center sm:px-8">
        <p className="text-xs tracking-wide text-zinc-500">
          Your first surprise of 2027 is waiting.
        </p>
      </footer>
    </div>
  );
}
