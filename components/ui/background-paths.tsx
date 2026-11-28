"use client";

import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView } from "framer-motion";
import styles from "./background-paths.module.css";

const FloatingPaths = memo(function FloatingPaths({
  position,
}: {
  position: number;
}) {
  return (
    <svg viewBox="0 0 696 316" fill="none" focusable="false">
      {Array.from({ length: 36 }, (_, i) => (
        <path
          key={i}
          d={`M-${380 - i * 5 * position} -${189 + i * 6}C-${380 - i * 5 * position} -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${152 - i * 5 * position} ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${684 - i * 5 * position} ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`}
          stroke="currentColor"
          strokeWidth={0.5 + i * 0.03}
          strokeOpacity={0.1 + i * 0.03}
          opacity={0.3}
          pathLength={1}
          strokeDasharray="1 1"
          data-animated={i % 3 === 0 ? "true" : undefined}
          data-mobile-animated={i % 6 === 0 ? "true" : undefined}
          style={
            i % 3 === 0
              ? ({
                  "--path-duration": `${20 + ((i * 7) % 11)}s`,
                } as CSSProperties)
              : undefined
          }
        />
      ))}
    </svg>
  );
});

/** Preserve all 72 paths, with bounded CSS motion instead of per-frame React/SVG writes. */
export const BackgroundPaths = memo(function BackgroundPaths() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root);
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAllowed(!document.hidden && !preference.matches);
    update();
    document.addEventListener("visibilitychange", update);
    preference.addEventListener("change", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      preference.removeEventListener("change", update);
    };
  }, []);
  const active = inView && allowed;
  return (
    <div
      ref={root}
      className={`hero-background-paths ${styles.paths}`}
      data-active={active}
      aria-hidden="true"
    >
      <FloatingPaths position={1} />
      <FloatingPaths position={-1} />
    </div>
  );
});
