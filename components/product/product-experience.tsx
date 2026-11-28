"use client";
import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FileText,
  Layers,
  Cpu,
  Sparkles,
  Truck,
  CircleHelp,
  GitCompareArrows,
} from "lucide-react";
import styles from "./studio.module.css";

export function ProductVisual({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      data-testid="product-visual"
      className={styles.visual}
      initial={false}
      animate={reduced ? {} : { opacity: [0.9, 1], y: [8, 0] }}
      transition={{ duration: 0.45 }}
    >
      {children}
    </motion.div>
  );
}
const sections = [
  ["product-overview", "Overview", FileText],
  ["configurations", "Configurations", Layers],
  ["configuration-comparison", "Compare options", GitCompareArrows],
  ["product-specifications", "Specifications", Cpu],
  ["product-features", "Features", Sparkles],
  ["service-information", "Delivery", Truck],
  ["product-faq", "FAQ", CircleHelp],
] as const;
export function ProductSectionNavigation() {
  const [active, setActive] = useState<string>("product-overview");
  const reduced = useReducedMotion();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-150px 0px -55% 0px", threshold: 0 },
    );
    for (const [id] of sections) {
      const target = document.getElementById(id);
      if (target) observer.observe(target);
    }
    return () => observer.disconnect();
  }, []);
  return (
    <nav className={styles.sectionNav} aria-label="Product sections">
      {sections.map(([id, label, Icon]) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={active === id ? "location" : undefined}
          onClick={(e) => {
            const target = document.getElementById(id);
            if (!target) return;
            e.preventDefault();
            setActive(id);
            history.replaceState(history.state, "", `#${id}`);
            target.scrollIntoView({
              behavior: reduced ? "instant" : "smooth",
              block: "start",
            });
          }}
        >
          <Icon size={16} aria-hidden="true" />
          {label}
        </a>
      ))}
    </nav>
  );
}

export function ProductEditorial({
  children,
  ...props
}: {
  children: ReactNode;
  id: string;
  className: string;
  "aria-labelledby": string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.section
      {...props}
      initial={false}
      whileInView={reduced ? {} : { opacity: [0.92, 1], y: [5, 0] }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.section>
  );
}
