"use client";

import { motion, useReducedMotion } from "framer-motion";

export default function JaanifyLoader({
  progress = 0,
  exiting = false,
}) {
  const reduceMotion = useReducedMotion();
  const percentage = Math.min(100, Math.max(0, Number(progress) || 0));

  return (
    <div
      className={`loader ${exiting ? "loader--exiting" : ""}`}
      data-testid="loader"
      role="status"
      aria-busy={!exiting}
      aria-hidden={exiting || undefined}
    >
      <div className="loader__content">
        <motion.div
          className="loader__mark"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.4, ease: "ease-out" }}
        >
          <span className="loader__word">Jaanify</span>
        </motion.div>

        <motion.div
          className="loader__bar-wrap"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.4, delay: 0.1, ease: "ease-out" }}
        >
          <div className="loader__bar">
            <motion.span
              className="loader__bar-fill"
              initial={false}
              animate={{ scaleX: percentage / 100 }}
              transition={
                reduceMotion
                  ? { duration: 0.3, ease: "ease-out" }
                  : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
              }
            />
          </div>
          <span className="loader__percent">{percentage}%</span>
        </motion.div>
      </div>

      <span className="sr-only">Loading Jaanify</span>
    </div>
  );
}