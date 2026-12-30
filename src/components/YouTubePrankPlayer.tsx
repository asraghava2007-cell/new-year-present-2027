"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Volume2, Loader2 } from "lucide-react";
import type { YTPlayer } from "@/types/youtube";

const RICKROLL_VIDEO_ID = "dQw4w9WgXcQ";

interface YouTubePrankPlayerProps {
  onPlaybackStarted: () => void;
  onVideoEnded?: () => void;
}

let ytApiPromise: Promise<void> | null = null;

export function loadYouTubeIframeAPI(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }

  if (window.YT && window.YT.Player) {
    return Promise.resolve();
  }

  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<void>((resolve) => {
    const existingCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (existingCallback) existingCallback();
      resolve();
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

export function YouTubePrankPlayer({
  onPlaybackStarted,
  onVideoEnded,
}: YouTubePrankPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const hasStartedRef = useRef(false);
  const onPlaybackStartedRef = useRef(onPlaybackStarted);
  const onVideoEndedRef = useRef(onVideoEnded);
  const blockedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    onPlaybackStartedRef.current = onPlaybackStarted;
  }, [onPlaybackStarted]);

  useEffect(() => {
    onVideoEndedRef.current = onVideoEnded;
  }, [onVideoEnded]);

  const clearBlockedTimer = useCallback(() => {
    if (blockedTimerRef.current) {
      clearTimeout(blockedTimerRef.current);
      blockedTimerRef.current = null;
    }
  }, []);

  const scheduleBlockedCheck = useCallback(
    (delayMs = 1500) => {
      clearBlockedTimer();
      blockedTimerRef.current = setTimeout(() => {
        if (!hasStartedRef.current) {
          setAutoplayBlocked(true);
        }
      }, delayMs);
    },
    [clearBlockedTimer]
  );

  useEffect(() => {
    let mounted = true;
    hasStartedRef.current = false;

    const initPlayer = async () => {
      await loadYouTubeIframeAPI();
      if (!mounted || !containerRef.current || !window.YT?.Player) return;

      // Create a fresh mount node inside containerRef so YT.Player can replace it cleanly
      const mountNode = document.createElement("div");
      mountNode.className = "h-full w-full";
      containerRef.current.innerHTML = "";
      containerRef.current.appendChild(mountNode);

      playerRef.current = new window.YT.Player(mountNode, {
        videoId: RICKROLL_VIDEO_ID,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (!mounted) return;
            setIsReady(true);
            try {
              event.target.unMute();
              event.target.setVolume(100);
              event.target.playVideo();
            } catch {
              setAutoplayBlocked(true);
            }
            scheduleBlockedCheck(1500);
          },
          onStateChange: (event) => {
            if (!mounted) return;
            const YTState = window.YT?.PlayerState;
            const playingState = YTState?.PLAYING ?? 1;
            const endedState = YTState?.ENDED ?? 0;
            const pausedState = YTState?.PAUSED ?? 2;
            const cuedState = YTState?.CUED ?? 5;
            const unstartedState = YTState?.UNSTARTED ?? -1;

            if (event.data === playingState) {
              clearBlockedTimer();
              setAutoplayBlocked(false);
              if (!hasStartedRef.current) {
                hasStartedRef.current = true;
                onPlaybackStartedRef.current();
              }
            } else if (event.data === endedState) {
              onVideoEndedRef.current?.();
            } else if (
              !hasStartedRef.current &&
              (event.data === pausedState ||
                event.data === cuedState ||
                event.data === unstartedState)
            ) {
              clearBlockedTimer();
              setAutoplayBlocked(true);
            }
          },
          onError: () => {
            if (!mounted) return;
            clearBlockedTimer();
            setHasError(true);
            setAutoplayBlocked(true);
          },
        },
      });
    };

    initPlayer();

    return () => {
      mounted = false;
      clearBlockedTimer();
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore teardown errors if iframe was already removed
      }
      playerRef.current = null;
    };
  }, [clearBlockedTimer, scheduleBlockedCheck]);

  const handleManualPlay = () => {
    const player = playerRef.current;
    if (!player) return;

    setAutoplayBlocked(false);
    setHasError(false);

    try {
      player.unMute();
      player.setVolume(100);
      player.playVideo();
    } catch {
      setAutoplayBlocked(true);
    }

    scheduleBlockedCheck(1800);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-zinc-950 shadow-[0_0_80px_-20px_rgba(255,255,255,0.12)]">
      {/* Top subtle window hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      <div className="relative aspect-video w-full bg-black">
        <div ref={containerRef} className="h-full w-full" />

        {/* Initial loading state before YT Player is ready */}
        <AnimatePresence>
          {!isReady && !hasError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#09090B]/95"
            >
              <Loader2
                className="h-6 w-6 animate-spin text-zinc-400"
                aria-hidden="true"
              />
              <p className="font-mono text-xs tracking-widest text-zinc-400 uppercase">
                Preparing your surprise...
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Prominent fallback PLAY VIDEO button when autoplay with sound is blocked */}
        <AnimatePresence>
          {autoplayBlocked && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#09090B]/85 backdrop-blur-sm p-6 text-center"
            >
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300">
                <Volume2 className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                <span>Sound required for full experience</span>
              </div>

              <motion.button
                type="button"
                onClick={handleManualPlay}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-semibold tracking-wide text-zinc-950 shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
              >
                <Play
                  className="h-4 w-4 fill-zinc-950 transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>PLAY VIDEO</span>
              </motion.button>

              {hasError && (
                <p className="text-xs text-zinc-400">
                  Unable to start automatically. Tap Play Video to continue.
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
