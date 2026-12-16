"use client";

import { motion, useReducedMotion } from "framer-motion";

export default function LoadingProgress({ progress = 0, label }) {
  const reduceMotion = useReducedMotion();
  const safeProgress = Math.min(100, Math.max(0, Number(progress) || 0));

  return (
    <div
      className="loader-progress"
      role="group"
      aria-label={label ?? "Loading progress"}
    >
      <div
        className="loader-progress__track"
        data-testid="loader-progress-track"
      >
        <motion.div
          className="loader-progress__bar"
          data-testid="loader-progress-bar"
          initial={false}
          animate={{ scaleX: safeProgress / 100 }}
          transition={
            reduceMotion
              ? { duration: 0.4, ease: "ease-out" }
              : { duration: 0.85, ease: [0.22, 1, 0.36, 1] }
          }
        />
      </div>

      {label ? (
        <p className="loader-progress__label" aria-live="polite">
          {label}
        </p>
      ) : null}
    </div>
  );
}