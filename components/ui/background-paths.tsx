"use client";

import { memo, useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationControls,
  useInView,
  useReducedMotion,
} from "framer-motion";

function FloatingPaths({
  position,
  active,
}: {
  position: number;
  active: boolean;
}) {
  const controls = useAnimationControls();
  useEffect(() => {
    if (active) {
      void controls.start((i: number) => ({
        pathLength: 1,
        opacity: [0.3, 0.6, 0.3],
        pathOffset: [0, 1, 0],
        transition: {
          duration: 20 + ((i * 7) % 11),
          repeat: Number.POSITIVE_INFINITY,
          ease: "linear",
        },
      }));
    } else controls.stop();
    return () => controls.stop();
  }, [active, controls]);

  return (
    <svg viewBox="0 0 696 316" fill="none" focusable="false">
      {Array.from({ length: 36 }, (_, i) => (
        <motion.path
          key={i}
          custom={i}
          d={`M-${380 - i * 5 * position} -${189 + i * 6}C-${380 - i * 5 * position} -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${152 - i * 5 * position} ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${684 - i * 5 * position} ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`}
          stroke="currentColor"
          strokeWidth={0.5 + i * 0.03}
          strokeOpacity={0.1 + i * 0.03}
          opacity={0.3}
          initial={false}
          animate={controls}
        />
      ))}
    </svg>
  );
}

/** Decorative paths from the supplied component, without its demo page layout. */
export const BackgroundPaths = memo(function BackgroundPaths() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root);
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const active = inView && visible && reduceMotion === false;
  return (
    <div ref={root} className="hero-background-paths" aria-hidden="true">
      <FloatingPaths position={1} active={active} />
      <FloatingPaths position={-1} active={active} />
    </div>
  );
});
