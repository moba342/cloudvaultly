"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  ChevronRight,
  Layers,
  Cpu,
  Cloud,
  Server,
  Check,
  GitCompareArrows,
  FileCheck2,
  Globe2,
  Terminal,
} from "lucide-react";
import { providers, faqs } from "@/lib/catalog";
import { ProviderIcon } from "./shell";
import { Catalog } from "./catalog";
import { BackgroundPaths } from "./ui/background-paths";
const homeProviders = providers.filter((p) =>
  ["aws", "azure", "google-cloud", "ibm"].includes(p.slug),
);
export function Infrastructure() {
  return (
    <div
      className="infrastructure"
      data-visual
      role="img"
      aria-label="Cloud infrastructure illustration showing connected compute racks and cloud providers"
    >
      <div className="infra-grid" />
      <div className="infra-halo" />
      <div className="infra-label">
        <span className="tiny-square" /> INFRASTRUCTURE, CONNECTED{" "}
        <span className="infra-coordinate">01 / CLOUD</span>
      </div>
      <svg
        className="circuit-lines"
        viewBox="0 0 600 520"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="circuit" x1="0" y1="0" x2="500" y2="500">
            <stop stopColor="#16444a" />
            <stop offset=".5" stopColor="#00F0FF" />
            <stop offset="1" stopColor="#183b40" />
          </linearGradient>
        </defs>
        <path
          d="M80 120H210V200H300M520 145H420V215H350M70 380H170V320H280M530 360H460V300H350M300 440V360M300 80V160"
          stroke="url(#circuit)"
          strokeWidth="1.2"
        />
        <path
          d="M80 125H205V205H280M515 150H425V220H365M75 385H175V325H280"
          stroke="#28545a"
          strokeWidth=".5"
        />
        {[
          [80, 120],
          [520, 145],
          [70, 380],
          [530, 360],
          [300, 80],
          [300, 440],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3" fill="#00F0FF" />
        ))}
      </svg>
      <div className="infra-platform">
        <span className="platform-outline" />
        <span className="platform-outline inner" />
      </div>
      <div className="rack-stack">
        <div className="rack-top">
          <Layers size={40} strokeWidth={1} />
          <span>COMPUTE</span>
        </div>
        {[0, 1, 2].map((n) => (
          <div className="rack-unit" key={n}>
            <div className="rack-slots">
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <div className="rack-lights">
              <span />
              <span />
              <span />
            </div>
            <span className="rack-number">0{n + 1}</span>
          </div>
        ))}
      </div>
      <div className="infra-provider provider-aws">
        <ProviderIcon id="aws" />
      </div>
      <div className="infra-provider provider-azure">
        <ProviderIcon id="azure" />
      </div>
      <div className="infra-provider provider-google">
        <ProviderIcon id="google-cloud" />
      </div>
      <div className="infra-small-tag tag-gpu">
        <Cpu size={13} /> GPU / vCPU
      </div>
      <div className="infra-small-tag tag-api">
        <Terminal size={13} /> AI & APIs
      </div>
      <div className="infra-bottom">
        <span>CONFIGURED FOR YOUR WORKLOAD</span>
        <Globe2 size={14} />
      </div>
    </div>
  );
}
export function Home() {
  const reduce = useReducedMotion();
  return (
    <>
      <section className="hero" data-enter aria-labelledby="hero-title">
        <BackgroundPaths />
        <div className="wrap">
          <div className="hero-grid">
            <motion.div
              className="hero-copy hero__text"
              initial={false}
              animate={reduce ? {} : { opacity: [1, 1], y: [12, 0] }}
              transition={{ duration: 0.65, ease: "easeOut" }}
            >
              <div className="hero-eyebrow">
                THE CLOUD, ON YOUR TERMS <span className="eyebrow-line" />
              </div>
              <h1 id="hero-title">
                Cloud infrastructure
                <br />
                for your <span className="gradient-text">next build.</span>
              </h1>
              <p className="hero-lead hero__lead">
                Compute, AI APIs, and cloud services.
                <br />
                Find the right cloud for your next build.
              </p>
              <div className="hero-actions">
                <Link prefetch={false} href="/catalog/" className="btn primary">
                  Browse services{" "}
                </Link>
                <Link
                  prefetch={false}
                  href="/contact/"
                  className="btn secondary"
                >
                  Talk to an expert{" "}
                </Link>
              </div>
              <div className="hero-assurance">
                <ShieldCheck size={16} />
                <span>
                  Clear scope. Transparent quotes. Customer-owned accounts.
                </span>
              </div>
              <div className="hero-categories">
                <div>
                  <strong>Cloud compute</strong>
                </div>
                <div>
                  <strong>AI & APIs</strong>
                </div>
                <div>
                  <strong>GPU infrastructure</strong>
                </div>
              </div>
            </motion.div>
            <motion.div
              className="hero-art hero__art"
              data-enter-media
              initial={false}
              animate={reduce ? {} : { scale: [0.98, 1] }}
              transition={{ duration: 0.9 }}
            >
              <Infrastructure />
              <Link
                prefetch={false}
                href="/catalog/"
                className="infra-floating"
              >
                <span className="floating-icon">
                  <Cloud size={21} />
                </span>
                <div>
                  <small>YOUR NEXT DEPLOYMENT</small>
                  <strong>Find your cloud configuration</strong>
                </div>
              </Link>
            </motion.div>
          </div>
          <div className="provider-strip">
            <p>
              5 service categories.
              <br />
              <span>One marketplace.</span>
            </p>
            <div className="provider-logos">
              {homeProviders.map((p) => (
                <Link
                  prefetch={false}
                  href={`/providers/${p.slug}/`}
                  aria-label={`View ${p.name} services`}
                  key={p.slug}
                >
                  <ProviderIcon id={p.icon} />
                  <span>{p.short}</span>
                </Link>
              ))}
            </div>
            <span className="provider-strip-note">
              Independent.
              <br />
              Provider agnostic.
            </span>
          </div>
        </div>
      </section>
      <section
        className="marketplace-section"
        id="marketplace"
        aria-labelledby="marketplace-title"
      >
        <div className="wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow blue">THE MARKETPLACE</p>
              <h2 id="marketplace-title">
                The building blocks of your next idea.
              </h2>
              <p>Find cloud services that fit the way you build.</p>
            </div>
            <Link prefetch={false} href="/catalog/" className="text-link">
              View all services{" "}
            </Link>
          </div>
          <Catalog compact />
        </div>
      </section>
      <section className="providers-section" aria-labelledby="providers-title">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow blue">YOUR CLOUD. YOUR CHOICE.</p>
              <h2 id="providers-title">Cloud platforms you know.</h2>
              <p>
                Start with your preferred provider. Find the service you need.
              </p>
            </div>
            <Link prefetch={false} href="/providers/" className="text-link">
              See all providers{" "}
            </Link>
          </div>
          <div className="provider-grid">
            {homeProviders.map((p, i) => (
              <Link
                prefetch={false}
                className="provider-card card"
                key={p.slug}
                href={`/providers/${p.slug}/`}
                aria-label={`View ${p.name} services`}
              >
                <div className="provider-card-top">
                  <ProviderIcon id={p.icon} />
                </div>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <div className="provider-card-link">View services </div>
              </Link>
            ))}
          </div>
          <div className="consulting-band card">
            <div className="consulting-icon">
              <ShieldCheck size={28} strokeWidth={1.3} />
            </div>
            <div>
              <h3>Cloud accounts, set up the right way.</h3>
              <p>
                Customer-owned accounts. Provider eligibility reviewed. Credit
                guidance without guarantees.
              </p>
            </div>
            <Link
              prefetch={false}
              href="/catalog/?category=Setup+%26+consulting"
              className="btn secondary"
            >
              See consulting services{" "}
            </Link>
          </div>
        </div>
      </section>
      <Process />
      <section className="faq-section" aria-labelledby="questions-title">
        <div className="wrap faq-layout grid">
          <div>
            <p className="eyebrow blue">BEFORE YOU BUILD</p>
            <h2 id="questions-title">
              Good questions.
              <br />
              Clear answers.
            </h2>
            <p>
              Know what you’re getting
              <br />
              before you commit.
            </p>
            <Link prefetch={false} href="/faq/" className="text-link">
              Read all questions{" "}
            </Link>
          </div>
          <div className="faq-list">
            {faqs.slice(0, 4).map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <span>+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="closing-section">
        <div className="wrap">
          <span className="closing-symbol">
            <Layers size={35} strokeWidth={1.1} />
          </span>
          <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
          <h2>Make room for your next build.</h2>
          <p>Choose your services. Define your scope. Get a quote.</p>
          <Link prefetch={false} href="/catalog/" className="btn primary">
            Browse services{" "}
          </Link>
        </div>
      </section>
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
      className="process-section section"
      data-moment="pinned-chapters"
      aria-labelledby="process-title"
    >
      <div className="wrap mo-pc__grid">
        <div className="mo-pc__text">
          <p className="eyebrow blue">FROM IDEA TO INFRASTRUCTURE</p>
          <h2 id="process-title">
            A better way
            <br />
            to buy cloud services.
          </h2>
          <ol className="mo-pc__steps">
            {[
              {
                title: "Find your fit",
                body: "Browse by provider or workload. Compare your options side by side.",
                icon: GitCompareArrows,
                code: "01",
                label: "SERVICE SELECTION",
                value: "A platform for your workload.",
                items: [
                  "Cloud computing",
                  "AI & API services",
                  "GPU infrastructure",
                ],
              },
              {
                title: "Make it yours",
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
                title: "Review before you commit",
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
                        href="/catalog/"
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
