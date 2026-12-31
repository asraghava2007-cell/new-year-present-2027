"use client";

import type { RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Volume2 } from "lucide-react";

interface LocalVideoPlayerProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  visible: boolean;
  autoplayBlocked: boolean;
  hasError: boolean;
  onManualPlay: () => void;
  onPlaying: () => void;
  onEnded: () => void;
  onError: () => void;
}

export function LocalVideoPlayer({
  videoRef,
  visible,
  autoplayBlocked,
  hasError,
  onManualPlay,
  onPlaying,
  onEnded,
  onError,
}: LocalVideoPlayerProps) {
  return (
    <div
      className={
        visible
          ? "relative w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-zinc-950 shadow-[0_0_80px_-20px_rgba(255,255,255,0.12)]"
          : "pointer-events-none fixed -left-[9999px] top-0 h-px w-px opacity-0 overflow-hidden"
      }
      aria-hidden={!visible}
    >
      {visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      )}

      <div className="relative aspect-video w-full bg-black">
        <video
          ref={videoRef}
          src="/media/surprise-2027.mp4"
          preload="auto"
          playsInline
          controls={visible}
          onPlaying={onPlaying}
          onEnded={onEnded}
          onError={onError}
          className="h-full w-full object-contain"
        />

        {/* Prominent fallback PLAY VIDEO button if browser blocks unmuted playback */}
        <AnimatePresence>
          {visible && autoplayBlocked && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#09090B]/85 p-6 text-center backdrop-blur-sm"
            >
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300">
                <Volume2 className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                <span>Sound required for full experience</span>
              </div>

              <motion.button
                type="button"
                onClick={onManualPlay}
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
