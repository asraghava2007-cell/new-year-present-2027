"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, RotateCw, Sparkles } from "lucide-react";
import { LocalVideoPlayer } from "./LocalVideoPlayer";
import { CelebrationOverlay } from "./CelebrationOverlay";
import type { ExperienceScene } from "./three/ExperienceCanvas";

const ExperienceCanvas = dynamic(
  () =>
    import("./three/ExperienceCanvas").then((mod) => ({
      default: mod.ExperienceCanvas,
    })),
  { ssr: false }
);

const CELEBRATION_DURATION_MS = 5000;

function playCountdownPulse(tick: number) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    const baseFreq = tick === 1 ? 220 : tick === 2 ? 165 : 130;
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      baseFreq * 0.65,
      ctx.currentTime + 0.35
    );

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.42);
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
    // Ignore audio errors when browser blocks Web Audio API
  }
}

export function PrankExperience() {
  const [scene, setScene] = useState<ExperienceScene>("universe");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [countdownValue, setCountdownValue] = useState(3);
  const [showCelebration, setShowCelebration] = useState(false);
  const [hasCelebrated, setHasCelebrated] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isRevealedRef = useRef(false);
  const celebrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  // Scene 2: Countdown 3 -> 2 -> 1 -> Portal
  useEffect(() => {
    if (scene !== "countdown") return;

    playCountdownPulse(3);

    const t1 = setTimeout(() => {
      setCountdownValue(2);
      playCountdownPulse(2);
    }, 1000);

    const t2 = setTimeout(() => {
      setCountdownValue(1);
      playCountdownPulse(1);
    }, 2000);

    const t3 = setTimeout(() => {
      setIsTransitioning(false);
      setScene("portal");
    }, 3050);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [scene]);

  const startSurprisePlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    setAutoplayBlocked(false);
    setVideoError(false);

    try {
      video.muted = false;
      video.volume = 1;
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          setAutoplayBlocked(true);
        });
      }
    } catch {
      setAutoplayBlocked(true);
    }
  }, []);

  // Scene 1 -> Scene 2 (also begins buffering the video if not already loading)
  const handleEnter2027 = () => {
    if (isTransitioning) return;
    setCountdownValue(3);
    setIsTransitioning(true);

    const video = videoRef.current;
    if (video && video.networkState === HTMLMediaElement.NETWORK_EMPTY) {
      video.load();
    }

    transitionTimerRef.current = setTimeout(() => {
      setIsTransitioning(false);
      setScene("countdown");
    }, 1050);
  };

  // Scene 3 -> Scene 4
  const handleRevealSurprise = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setShowCelebration(false);
    setHasCelebrated(false);
    setAutoplayBlocked(false);
    isRevealedRef.current = false;

    // Unlock HTML5 video playback inside the user gesture before the 1.15s portal fly-through
    const video = videoRef.current;
    if (video) {
      try {
        video.muted = true;
        const unlockPromise = video.play();
        if (unlockPromise !== undefined) {
          unlockPromise
            .then(() => {
              if (!isRevealedRef.current) {
                video.pause();
                video.currentTime = 0;
              }
            })
            .catch(() => {});
        }
      } catch {
        // Ignore unlock errors; startSurprisePlayback handles fallback
      }
    }

    transitionTimerRef.current = setTimeout(() => {
      isRevealedRef.current = true;
      setIsTransitioning(false);
      setScene("surprise");
      startSurprisePlayback();
    }, 1150);
  };

  // Triggered strictly when the video confirms playback has started
  const handlePlaybackStarted = useCallback(() => {
    const video = videoRef.current;
    // Only trigger celebration when actually in surprise scene and unmuted/visible
    if (scene !== "surprise" || !video || video.muted) return;

    setAutoplayBlocked(false);
    if (hasCelebrated) return;
    setHasCelebrated(true);
    setShowCelebration(true);

    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
    }
    celebrationTimerRef.current = setTimeout(() => {
      setShowCelebration(false);
    }, CELEBRATION_DURATION_MS);
  }, [hasCelebrated, scene]);

  const handleGoToFinal = useCallback(() => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    setShowCelebration(false);
    setScene("final");
  }, []);

  // Scene 5: RICKROLL AGAIN -> replay video in Scene 4
  const handleRickrollAgain = () => {
    clearTimers();
    setShowCelebration(false);
    setHasCelebrated(false);
    setIsTransitioning(false);
    setScene("surprise");
    startSurprisePlayback();
  };

  // Scene 5 (or header): REPLAY EXPERIENCE -> restart from Scene 1
  const handleReplayExperience = () => {
    clearTimers();
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    setShowCelebration(false);
    setHasCelebrated(false);
    setAutoplayBlocked(false);
    setIsTransitioning(false);
    setCountdownValue(3);
    setScene("universe");
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#09090B] text-zinc-50">
      {/* Lazy-loaded Three.js 3D Universe / Countdown / Portal */}
      <ExperienceCanvas
        scene={scene}
        isTransitioning={isTransitioning}
        countdownValue={countdownValue}
      />

      {/* Subtle top vignette for legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-[radial-gradient(ellipse_80%_60%_at_50%_50%,transparent_35%,rgba(9,9,11,0.75)_100%)]"
      />

      {/* Full-screen New Year Celebration Overlay (triggered on playback start) */}
      <CelebrationOverlay visible={showCelebration} />

      {/* Minimal Top Navigation */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-8">
        <button
          type="button"
          onClick={handleReplayExperience}
          className="group flex cursor-pointer items-center gap-2.5 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#09090B]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/[0.04] font-mono text-xs font-semibold text-white transition-colors group-hover:border-white/30 group-hover:bg-white/[0.08]">
            27
          </span>
          <span className="text-sm font-semibold tracking-tight text-white sm:text-base">
            PROJECT 2027
          </span>
        </button>

        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 font-mono text-[10px] font-medium tracking-[0.16em] text-zinc-400 sm:text-[11px]">
          AN UNEXPECTED BEGINNING
        </span>
      </header>

      {/* Main Stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-8 sm:px-8">
        {/* Persistent preloaded video element: preloads offscreen during countdown/portal, shown in Scene 4 */}
        <div
          className={
            scene === "surprise"
              ? "mx-auto w-full max-w-4xl"
              : "pointer-events-none fixed -left-[9999px] top-0 h-px w-px opacity-0"
          }
        >
          <LocalVideoPlayer
            videoRef={videoRef}
            visible={scene === "surprise"}
            autoplayBlocked={autoplayBlocked}
            hasError={videoError}
            onManualPlay={startSurprisePlayback}
            onPlaying={handlePlaybackStarted}
            onEnded={handleGoToFinal}
            onError={() => {
              setVideoError(true);
              setAutoplayBlocked(true);
            }}
          />
        </div>

        <AnimatePresence mode="wait">
          {/* SCENE 1: THE 2027 UNIVERSE */}
          {scene === "universe" && (
            <motion.section
              key="scene-universe"
              initial={{ opacity: 0, y: 16 }}
              animate={{
                opacity: isTransitioning ? 0 : 1,
                y: isTransitioning ? -12 : 0,
              }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-28 flex w-full max-w-3xl flex-col items-center text-center sm:mt-44"
            >
              <h1 className="bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-2xl font-semibold tracking-[0.06em] text-transparent sm:text-4xl">
                SOMETHING EXTRAORDINARY AWAITS YOU
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                A new year. A new beginning. An unexpected experience.
              </p>

              <motion.button
                type="button"
                onClick={handleEnter2027}
                disabled={isTransitioning}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group relative mt-9 inline-flex cursor-pointer items-center gap-3 rounded-full border border-cyan-400/40 bg-white/[0.06] px-8 py-4 text-xs font-semibold tracking-[0.18em] text-white shadow-[0_0_35px_-6px_rgba(56,189,248,0.45)] backdrop-blur-sm transition-all duration-300 hover:border-cyan-300/80 hover:bg-white/[0.12] hover:shadow-[0_0_45px_-4px_rgba(56,189,248,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#09090B] disabled:pointer-events-none sm:text-sm"
              >
                <span>ENTER 2027</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>
            </motion.section>
          )}

          {/* SCENE 2: COUNTDOWN EXPERIENCE */}
          {scene === "countdown" && (
            <motion.section
              key="scene-countdown"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none mx-auto mt-48 flex flex-col items-center text-center sm:mt-56"
            >
              <p className="font-mono text-xs tracking-[0.28em] text-zinc-400 uppercase">
                INITIALIZING 2027 SEQUENCE
              </p>
            </motion.section>
          )}

          {/* SCENE 3: THE PORTAL */}
          {scene === "portal" && (
            <motion.section
              key="scene-portal"
              initial={{ opacity: 0, y: 18 }}
              animate={{
                opacity: isTransitioning ? 0 : 1,
                y: isTransitioning ? -14 : 0,
              }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-32 flex w-full max-w-2xl flex-col items-center text-center sm:mt-52"
            >
              <h2 className="bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-2xl font-semibold tracking-[0.06em] text-transparent sm:text-4xl">
                YOUR 2027 SURPRISE IS READY
              </h2>

              <motion.button
                type="button"
                onClick={handleRevealSurprise}
                disabled={isTransitioning}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group relative mt-8 inline-flex cursor-pointer items-center gap-3 rounded-full border border-amber-300/40 bg-white px-8 py-4 text-xs font-semibold tracking-[0.16em] text-zinc-950 shadow-[0_0_45px_-6px_rgba(251,191,36,0.45)] transition-all duration-300 hover:bg-zinc-100 hover:shadow-[0_0_55px_-4px_rgba(251,191,36,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#09090B] disabled:pointer-events-none sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-zinc-950" aria-hidden="true" />
                <span>REVEAL MY SURPRISE</span>
              </motion.button>
            </motion.section>
          )}

          {/* SCENE 4: CONTINUE ACTION BELOW PRELOADED VIDEO */}
          {scene === "surprise" && (
            <motion.section
              key="scene-surprise-controls"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="mx-auto mt-7 flex w-full max-w-4xl flex-col items-center text-center"
            >
              <button
                type="button"
                onClick={handleGoToFinal}
                className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-zinc-300 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
              >
                <span>CONTINUE</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </motion.section>
          )}

          {/* SCENE 5: FINAL SCREEN */}
          {scene === "final" && (
            <motion.section
              key="scene-final"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex w-full max-w-2xl flex-col items-center text-center"
            >
              <span className="mb-4 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 font-mono text-[11px] tracking-[0.2em] text-zinc-400">
                2027 · COMPLETE
              </span>

              <h2 className="bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-5xl">
                MISSION ACCOMPLISHED.
              </h2>

              <p className="mt-5 text-base font-medium text-zinc-200 sm:text-lg">
                Your first prank of 2027 is complete.
              </p>

              <p className="mt-2 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
                May your year be full of happiness, success, laughter and
                unexpected surprises!
              </p>

              <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
                <motion.button
                  type="button"
                  onClick={handleRickrollAgain}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-xs font-semibold tracking-[0.14em] text-zinc-950 shadow-[0_0_30px_-6px_rgba(255,255,255,0.35)] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
                >
                  <span>RICKROLL AGAIN</span>
                  <RotateCw
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180"
                    aria-hidden="true"
                  />
                </motion.button>

                <motion.button
                  type="button"
                  onClick={handleReplayExperience}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-7 py-3.5 text-xs font-semibold tracking-[0.14em] text-zinc-100 transition-colors hover:border-white/30 hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
                >
                  <span>REPLAY EXPERIENCE</span>
                </motion.button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-20 mx-auto w-full max-w-6xl px-6 py-6 text-center sm:px-8">
        <p className="text-xs tracking-wide text-zinc-500">
          Your first surprise of 2027 is waiting.
        </p>
      </footer>
    </div>
  );
}
