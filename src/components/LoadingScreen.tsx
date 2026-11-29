import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useReducedMotionPref } from '../utils/webgl';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const reducedMotion = useReducedMotionPref();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const duration = reducedMotion ? 120 : 700;
    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [onComplete, reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090b] text-zinc-100"
          aria-label="Loading Shruhood digital universe"
        >
          <div className="relative flex flex-col items-center gap-5">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <svg
                viewBox="0 0 64 64"
                className={`h-16 w-16 ${reducedMotion ? '' : 'animate-orbit-slow'}`}
                fill="none"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="rgba(255, 255, 255, 0.14)"
                  strokeWidth="1"
                  strokeDasharray="4 5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="20"
                  stroke="rgba(56, 189, 248, 0.45)"
                  strokeWidth="1.25"
                />
                <circle cx="32" cy="4" r="2" fill="#38bdf8" />
              </svg>
              <span className="font-display absolute text-base font-bold tracking-tight text-zinc-100">
                S
              </span>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <span className="font-display text-sm font-semibold tracking-tight text-zinc-100">
                shruhood
              </span>
              <span className="font-mono text-[11px] text-zinc-500">
                initializing workspace
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setVisible(false);
                onComplete();
              }}
              className="mt-1 text-xs text-zinc-500 transition-colors hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
