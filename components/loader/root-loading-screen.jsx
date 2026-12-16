"use client";

import { useEffect, useState } from "react";
import JaanifyLoader from "./index";

const MINIMUM_VISIBLE_MS = 900;
const EXIT_DELAY_MS = 250;

export default function RootLoadingScreen({
  minimumDelay = MINIMUM_VISIBLE_MS,
  exitDelay = EXIT_DELAY_MS,
}) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!exiting) return undefined;
    const timer = window.setTimeout(() => setDone(true), exitDelay);
    return () => window.clearTimeout(timer);
  }, [exiting, exitDelay]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();

    if (reduced) {
      const timer = window.setTimeout(() => setExiting(true), exitDelay);
      return () => window.clearTimeout(timer);
    }

    let rafId = 0;
    let exitTimer = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const eased = 1 - Math.pow(1 - Math.min(1, elapsed / minimumDelay), 3);
      setProgress(Math.min(90, Math.round(8 + 82 * eased)));

      if (elapsed < minimumDelay) {
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        exitTimer = window.setTimeout(() => setExiting(true), exitDelay);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
    };
  }, [minimumDelay, exitDelay]);

  if (done) return null;

  return <JaanifyLoader progress={progress} exiting={exiting} />;
}