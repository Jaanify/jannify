"use client";

import { motion, useReducedMotion } from "framer-motion";
import FloatingParticles from "./particles";
import LoadingProgress from "./progress";

const EASE = [0.22, 1, 0.36, 1];

export default function JaanifyLoader({
  progress = 0,
  label = "Preparing your experience",
  theme = "dark",
  exiting = false,
}) {
  const reduceMotion = useReducedMotion();
  const percentage = Math.min(100, Math.max(0, Number(progress) || 0));
  const isDark = theme !== "light";

  return (
    <div
      className={`loader ${isDark ? "loader--dark" : "loader--light"} ${
        exiting ? "loader--exiting" : ""
      }`}
      data-testid="loader"
      data-exiting={exiting ? "true" : "false"}
      role="status"
      aria-busy={!exiting}
      aria-hidden={exiting || undefined}
    >
      <FloatingParticles />
      <div className="loader__glow" aria-hidden="true" />

      <div className="loader__content">
        <motion.div
          className="loader__mark"
          initial={reduceMotion ? false : { scale: 0.92, opacity: 0, rotate: -6 }}
          animate={reduceMotion ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1, rotate: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: EASE }}
        >
          <motion.span
            className="loader__halo"
            aria-hidden="true"
            animate={
              reduceMotion
                ? undefined
                : { scale: [1, 1.08, 1], opacity: [0.5, 0.8, 0.5] }
            }
            transition={
              reduceMotion
                ? undefined
                : { duration: 6, repeat: Infinity, ease: "ease-in-out" }
            }
          />
          <span className="loader__word" aria-label="Jaanify">
            Jaan<span className="loader__word-accent">ify</span>
          </span>
        </motion.div>

        <motion.div
          className="loader__copy"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.7, delay: 0.15, ease: "ease-out" }
          }
        >
          <p className="loader__tagline">Bringing Hearts Closer</p>
          <LoadingProgress
            progress={percentage}
            label={`${label} · ${percentage}%`}
          />
        </motion.div>
      </div>

      <span className="sr-only">{isDark ? "Loading Jaanify" : "Loading"}</span>
    </div>
  );
}