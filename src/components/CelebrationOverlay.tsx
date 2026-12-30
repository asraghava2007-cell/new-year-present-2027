"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { ConfettiCanvas } from "./ConfettiCanvas";

interface CelebrationOverlayProps {
  visible: boolean;
}

export function CelebrationOverlay({ visible }: CelebrationOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="celebration-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-[#09090B]/88 backdrop-blur-md px-6"
          role="status"
          aria-live="polite"
        >
          {/* Ambient celebratory spotlight */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_50%,rgba(250,250,250,0.09),transparent_70%)]"
          />

          <ConfettiCanvas active={visible} />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              x: [0, -5, 5, -3, 3, 0],
            }}
            exit={{ opacity: 0, scale: 1.03, y: -8 }}
            transition={{
              duration: 0.6,
              ease: [0.16, 1, 0.3, 1],
              x: { duration: 0.42, ease: "easeOut" },
            }}
            className="relative z-20 mx-auto flex max-w-3xl flex-col items-center text-center"
          >
            {/* First message */}
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-medium tracking-[0.18em] text-amber-300 sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>🎉 CONGRATULATIONS!</span>
            </motion.div>

            {/* Second message */}
            <motion.h2
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.45, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl font-semibold tracking-tight text-zinc-200 sm:text-5xl"
            >
              HAPPY NEW YEAR 2027!
            </motion.h2>

            {/* Third message (Main punchline) */}
            <motion.p
              initial={{ opacity: 0, y: 20, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.9, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-6xl md:text-7xl"
            >
              YOU JUST GOT RICKROLLED!
            </motion.p>

            {/* Additional subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.35, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg"
            >
              Congratulations! You&apos;ve officially become the first victim of 2027.
            </motion.p>

            {/* Subtle 5s reveal indicator bar */}
            <motion.div
              aria-hidden="true"
              className="mt-10 h-px w-40 overflow-hidden rounded-full bg-white/10"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 5, ease: "linear" }}
                style={{ transformOrigin: "left" }}
                className="h-full w-full bg-gradient-to-r from-zinc-400 via-white to-amber-300"
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
