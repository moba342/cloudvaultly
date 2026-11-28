"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowUpRight,
  List,
  SquaresFour,
  Stack,
  type Icon,
} from "@phosphor-icons/react";
import styles from "./animated-collection.module.css";

export type CollectionItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
  price: string;
  configurations: number;
};
type ViewMode = "list" | "card" | "pack";
const views: { id: ViewMode; label: string; icon: Icon }[] = [
  { id: "list", label: "List view", icon: List },
  { id: "card", label: "Card view", icon: SquaresFour },
  { id: "pack", label: "Stack view", icon: Stack },
];

/** A bounded discovery animation. The full marketplace grid remains unchanged. */
export function LayoutSwitcher({
  items,
}: {
  items: readonly CollectionItem[];
}) {
  const [view, setView] = useState<ViewMode>("list");
  const reduce = useReducedMotion();
  const id = useId();
  const transition = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 350, damping: 32, mass: 0.7 };
  const configurations = items.reduce((n, item) => n + item.configurations, 0);
  if (!items.length) return null;
  return (
    <section
      className={styles.collection}
      aria-labelledby={`${id}-title`}
      data-testid="animated-collection"
      data-view={view}
    >
      <LayoutGroup id={id}>
        <div className={styles.intro}>
          <p className="eyebrow">A CLOSER LOOK</p>
          <h2 id={`${id}-title`}>Explore cloud configurations.</h2>
          <p>
            Two starting points for compute and AI. Explore a view, then open a
            product to choose its configuration.
          </p>
          <div
            className={styles.tabs}
            role="group"
            aria-label="Product showcase layout"
          >
            {views.map(({ id: mode, label, icon: Icon }) => (
              <button
                type="button"
                key={mode}
                aria-label={label}
                aria-pressed={view === mode}
                onClick={() => setView(mode)}
              >
                {view === mode && (
                  <motion.span
                    className={styles.indicator}
                    layoutId={`${id}-active-view`}
                    transition={transition}
                  />
                )}
                <span>
                  <Icon size={16} weight="regular" aria-hidden="true" />
                  {label.split(" ")[0]}
                </span>
              </button>
            ))}
          </div>
          <span className={styles.scope}>
            {items.length} products · {configurations} configurations
          </span>
        </div>
        <div className={styles.stage}>
          <motion.div
            className={`${styles.items} ${styles[view]}`}
            layout={!reduce}
            transition={transition}
          >
            {items.map((item, index) => (
              <motion.article
                key={item.id}
                layout={!reduce}
                transition={transition}
                className={styles.item}
                animate={
                  view === "pack"
                    ? {
                        rotate: index === 0 ? -8 : 6,
                        x: index === 0 ? -24 : 24,
                        y: index === 0 ? 0 : 8,
                      }
                    : { rotate: 0, x: 0, y: 0 }
                }
                style={{ zIndex: view === "pack" ? items.length - index : 1 }}
              >
                <Link
                  href={item.href}
                  prefetch={false}
                  aria-label={`Explore ${item.title}`}
                >
                  <motion.div
                    className={styles.image}
                    layout={!reduce}
                    transition={transition}
                  >
                    <img
                      src={item.image}
                      srcSet={`${item.image.replace("/products/", "/products/studio/").replace(".webp", "-320.webp")} 320w, ${item.image.replace("/products/", "/products/studio/").replace(".webp", "-480.webp")} 480w`}
                      sizes="(max-width:600px) 150px, 240px"
                      alt=""
                      width={768}
                      height={512}
                      loading="lazy"
                      decoding="async"
                    />
                  </motion.div>
                  <AnimatePresence initial={false} mode="popLayout">
                    {view !== "pack" && (
                      <motion.div
                        key="info"
                        className={styles.info}
                        initial={reduce ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.12 }}
                      >
                        <span className={styles.provider}>{item.subtitle}</span>
                        <h3>{item.title}</h3>
                        <span className={styles.price}>
                          {item.price}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Link>
              </motion.article>
            ))}
          </motion.div>
          {view === "pack" && (
            <p className={styles.stackHint}>
              Select a card to explore its configurations.
            </p>
          )}
        </div>
      </LayoutGroup>
    </section>
  );
}
export default LayoutSwitcher;
