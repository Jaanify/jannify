"use client";

import { motion, useReducedMotion } from "framer-motion";

const PARTICLES = [
  { left: "7%", top: "74%", size: 5, delay: 0, duration: 11, drift: 26, opacity: 0.5 },
  { left: "15%", top: "56%", size: 3, delay: 1.4, duration: 13, drift: -18, opacity: 0.35 },
  { left: "25%", top: "84%", size: 6, delay: 2.2, duration: 12, drift: 22, opacity: 0.45 },
  { left: "34%", top: "46%", size: 2.5, delay: 0.7, duration: 14, drift: -14, opacity: 0.3 },
  { left: "43%", top: "80%", size: 4, delay: 3.1, duration: 11.5, drift: 20, opacity: 0.4 },
  { left: "52%", top: "52%", size: 3, delay: 1.9, duration: 13.5, drift: -20, opacity: 0.35 },
  { left: "60%", top: "86%", size: 5, delay: 0.4, duration: 12.5, drift: 18, opacity: 0.45 },
  { left: "69%", top: "60%", size: 2.5, delay: 2.6, duration: 14.5, drift: -16, opacity: 0.3 },
  { left: "78%", top: "78%", size: 6, delay: 1.1, duration: 12, drift: 24, opacity: 0.45 },
  { left: "86%", top: "50%", size: 3, delay: 3.4, duration: 13, drift: -18, opacity: 0.35 },
  { left: "94%", top: "72%", size: 4, delay: 0.9, duration: 11.8, drift: 20, opacity: 0.4 },
  { left: "11%", top: "32%", size: 3, delay: 2.8, duration: 15, drift: -14, opacity: 0.25 },
  { left: "71%", top: "28%", size: 4, delay: 1.6, duration: 14, drift: 16, opacity: 0.3 },
  { left: "46%", top: "20%", size: 2.5, delay: 0.3, duration: 15.5, drift: -12, opacity: 0.25 },
  { left: "96%", top: "36%", size: 3, delay: 2.4, duration: 14, drift: -16, opacity: 0.3 },
];

export default function FloatingParticles() {
  const reduceMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="loader-particles" data-testid="loader-particles">
      {PARTICLES.map((particle, index) => (
        <motion.span
          key={index}
          className="loader-particle"
          initial={false}
          animate={
            reduceMotion
              ? undefined
              : {
                  y: [0, -18, 0],
                  x: [0, particle.drift, 0],
                  scale: [1, 1.35, 1],
                }
          }
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: particle.duration,
                  delay: particle.delay,
                  ease: "ease-in-out",
                  repeat: Infinity,
                  repeatType: "reverse",
                }
          }
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            opacity: particle.opacity,
          }}
        />
      ))}
    </div>
  );
}