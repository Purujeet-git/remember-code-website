"use client";

import gsap from "gsap";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { CopyButton } from "./CopyButton";
import { ScanlineBanner } from "./ScanlineBanner";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  useEffect(() => {
    const el = heroRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from("[data-hero-line]", {
        yPercent: 108,
        opacity: 0,
        duration: 1.05,
        stagger: 0.14,
      }).from(
        "[data-hero-meta]",
        {
          y: 16,
          opacity: 0,
          duration: 0.85,
          stagger: 0.08,
        },
        "-=0.65"
      );
    }, heroRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={heroRef}
      className="relative min-h-[calc(100svh-3rem)] flex flex-col justify-between overflow-hidden"
    >
      {/* Upper text section matching reference screenshot: full-width headline + right run command + 3-point caption baseline */}
      <div className="w-full px-4 md:px-6 pt-5 pb-4 flex-1 flex flex-col justify-between gap-6">
        <div className="w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-end gap-6 lg:gap-10">
          <h1
            className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.03]"
            style={{ fontSize: "clamp(28px, 4.4vw, 70px)" }}
          >
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero-line className="block will-change-transform">
                remember-code turns solved work
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero-line className="block will-change-transform">
                into local memory: a system that
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero-line className="block will-change-transform">
                recalls, reuses, and cuts api cost.
              </span>
            </span>
          </h1>

          {/* Compact copyable run command placed in the right whitespace */}
          <div
            data-hero-meta
            className="w-full lg:w-[310px] xl:w-[340px] shrink-0 bg-[var(--surface)] border border-[var(--line)] rounded-[2px] p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
              <span className="mono text-[11px] text-[var(--muted)]">
                run locally
              </span>
              <CopyButton value={site.hero.quickCommand} label="copy" />
            </div>
            <div className="flex flex-col gap-1.5 overflow-x-auto">
              <code className="mono text-[12px] md:text-[13px] text-[var(--ink)] whitespace-nowrap">
                <span className="text-[var(--muted)] select-none">$ </span>
                npm install -g remember-code
              </code>
              <code className="mono text-[12px] md:text-[13px] text-[var(--ink)] whitespace-nowrap">
                <span className="text-[var(--muted)] select-none">$ </span>
                remember-code connect
              </code>
            </div>
          </div>
        </div>

        <div
          data-hero-meta
          className="w-full flex flex-wrap items-end justify-between gap-4 text-[13px] md:text-[14px] text-[var(--ink)] pt-2"
        >
          <span>~7 ms local recall</span>
          <div className="text-center leading-[1.2] hidden sm:block">
            <div>{site.name}</div>
            <div className="text-[var(--muted)]">©2026</div>
          </div>
          <span>94.5% fewer billed tokens</span>
        </div>
      </div>

      {/* Full-width 45vh scanline wordmark canvas */}
      <div className="w-full h-[45svh] shrink-0">
        <ScanlineBanner
          text="REMEMBER"
          fillHeight
          ink="#EEF0F4"
          background="#10141D"
          glitchColor="#7B93FF"
          className="h-full"
        />
      </div>
    </section>
  );
}
