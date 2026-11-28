"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ShieldCheck,
  Cpu,
  Check,
  GitDiff as GitCompareArrows,
  FileText as FileCheck2,
} from "@phosphor-icons/react";
import {
  HomeValue,
  HomeBenefits,
  HomeMetrics,
  HomeReach,
  HomeProof,
  HomeFaq,
  HomeClose,
} from "./home-sections";
import styles from "./home-marketplace.module.css";
import { Catalog } from "./catalog";
import { HomeHero } from "./home-hero";
export function Home() {
  return (
    <>
      <HomeHero />
      <>
        <section
          className={`marketplace-section ${styles.home}`}
          id="marketplace"
          aria-labelledby="marketplace-title"
        >
          <div className="wrap">
            <div className="section-heading">
              <div>
                <p className="eyebrow">THE PRODUCT COLLECTION</p>
                <h2 id="marketplace-title">
                  Your next configuration starts here.
                </h2>
                <p>Choose a platform. Explore the details. Find your fit.</p>
              </div>
              <Link prefetch={false} href="/cloud-service-pricing/" className="text-link">
                Explore all products <ArrowUpRight size={17} />
              </Link>
            </div>
            <p className={styles.cartNote}>
              Your cart collects selected configurations. Availability and
              delivery require confirmation; online payment is not connected.
            </p>
            <Catalog compact homepage />
          </div>
        </section>
        <Process />
        <HomeValue />
        <HomeBenefits />
        <HomeMetrics />
        <HomeReach />
        <HomeProof />
        <HomeFaq />
        <HomeClose />
      </>
    </>
  );
}
function Process() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const host = root.current;
    let instance: { destroy?: () => void } | undefined;
    let active = true;
    import("@/lib/animations/pinned-chapters")
      .then(async (module) => {
        if (!active || !host) return;
        instance = module.mountPinnedChapters(host);
        if (!active) instance?.destroy?.();
      })
      .catch((error: unknown) => {
        if (!active || !host) return;
        host.classList.add("mo-safe");
        console.error("Could not initialize pinned-chapters animation", error);
      });
    return () => {
      active = false;
      instance?.destroy?.();
    };
  }, []);
  return (
    <section
      ref={root}
      className={`process-section section ${styles.home}`}
      data-moment="pinned-chapters"
      aria-labelledby="process-title"
    >
      <div className="wrap mo-pc__grid">
        <div className="mo-pc__text">
          <p className="eyebrow blue">FIND THE RIGHT ACCOUNT</p>
          <h2 id="process-title">
            A cloud configuration
            <br />
            that fits your work.
          </h2>
          <ol className="mo-pc__steps">
            {[
              {
                title: "Start with your workload",
                body: "Browse by provider or workload. Compare your options side by side.",
                icon: GitCompareArrows,
                code: "01",
                label: "SERVICE SELECTION",
                value: "A platform for your workload.",
                items: [
                  "AWS vCPU Accounts",
                  "Azure GPT AI Accounts",
                  "Google Cloud Accounts",
                ],
              },
              {
                title: "Choose your configuration",
                body: "Select a configuration and describe exactly what your project needs.",
                icon: Cpu,
                code: "02",
                label: "YOUR CONFIGURATION",
                value: "Infrastructure with a purpose.",
                items: [
                  "Choose a service variation",
                  "Define your requirements",
                  "Review your request",
                ],
              },
              {
                title: "Keep the scope clear",
                body: "Confirm scope, availability, pricing, and delivery before any payment.",
                icon: FileCheck2,
                code: "03",
                label: "QUOTE REVIEW",
                value: "Every detail, before you buy.",
                items: [
                  "Agreed technical scope",
                  "Confirmed pricing",
                  "Clear delivery terms",
                ],
              },
            ].map((s) => (
              <li key={s.code} className="mo-pc__step">
                <h3>
                  <span>{s.code}</span>
                  {s.title}
                </h3>
                <p>{s.body}</p>
                <figure className="mo-pc__visual">
                  <div className="process-window">
                    <div className="process-window-bar">
                      <span />
                      <span />
                      <span />
                      <small>saphry / request</small>
                    </div>
                    <div className="process-window-body">
                      <s.icon size={36} strokeWidth={1.1} />
                      <span className="eyebrow">{s.label}</span>
                      <h4>{s.value}</h4>
                      {s.items.map((i) => (
                        <div className="process-item" key={i}>
                          <Check size={15} />
                          {i}
                        </div>
                      ))}
                      <Link
                        prefetch={false}
                        href="/cloud-service-pricing/"
                        className="text-link"
                      >
                        Find your services{" "}
                      </Link>
                    </div>
                    <div className="process-window-foot">
                      <ShieldCheck size={14} /> No payment before quote
                      confirmation
                    </div>
                  </div>
                </figure>
              </li>
            ))}
          </ol>
        </div>
        <div className="mo-pc__visuals frame" />
      </div>
    </section>
  );
}
