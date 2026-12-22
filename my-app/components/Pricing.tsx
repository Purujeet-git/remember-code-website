"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { useScramble } from "./ScrambleText";
import { ShiftTransition } from "./ShiftTransition";

export function Pricing() {
  const sectionRef = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);
  const { display: statementLabel, trigger } = useScramble(
    "simple. local. aligned",
    680
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEntered(true);
          trigger();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [trigger]);

  const [freePlan, teamPlan] = site.pricing.plans;

  return (
    <>
      <ShiftTransition direction="in" tone="sand" overlap={false} />
      <section
        id="pricing"
        ref={sectionRef}
        aria-labelledby="pricing-heading"
        className="sand-band relative -mt-px px-4 md:px-6 pt-[clamp(48px,7vw,96px)] pb-[clamp(48px,7vw,88px)]"
      >
        <h2 id="pricing-heading" className="sr-only">
          {site.pricing.heading}
        </h2>

        {/* Top editorial statement matching video frame_06 */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-x-10 items-start mb-[clamp(40px,6vw,72px)]">
          <div className="lg:col-span-4 text-[14px] md:text-[15px] leading-[1.35] text-[var(--ink)]">
            <div aria-label="simple. local. aligned">
              <span aria-hidden="true">{statementLabel}</span>
            </div>
            <div className="text-[var(--muted)]">with your own machine.</div>
          </div>

          <p
            className={`lg:col-span-8 text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.06] md:indent-[18%] transition-all duration-1000 ease-out ${
              entered ? "opacity-100 translate-y-0" : "opacity-30 translate-y-4"
            }`}
            style={{ fontSize: "clamp(28px, 4.2vw, 64px)" }}
          >
            your memory lives in your local sqlite-vec file with zero cloud
            markup or embedding fees
          </p>
        </div>

        {/* Full-width horizontal ruled comparison matrix matching video frame_07 */}
        <div className="w-full border-t border-[var(--line)]">
          {/* Header row: plan / open source / team */}
          <div className="grid grid-cols-12 gap-4 py-5 md:py-7 border-b border-[var(--line)] items-start">
            <div className="col-span-12 md:col-span-3 text-[13px] md:text-[14px] text-[var(--ink)]">
              plan
            </div>
            <div className="col-span-6 md:col-span-3 md:text-right text-[clamp(24px,2.8vw,38px)] leading-none tracking-[-0.02em] font-normal text-[var(--ink)]">
              {freePlan.name.replace(" & open source", "")}
            </div>
            <div className="col-span-6 md:col-span-3 md:text-right text-[clamp(24px,2.8vw,38px)] leading-none tracking-[-0.02em] font-normal text-[var(--ink)]">
              {teamPlan.name}
            </div>
            <div className="col-span-12 md:col-span-3 text-[12px] leading-[1.4] text-[var(--muted)] md:pl-4">
              MIT licensed native binary. No hidden vector DB tax. No mandatory
              cloud account.
            </div>
          </div>

          {/* Price row */}
          <div className="grid grid-cols-12 gap-4 py-5 md:py-6 border-b border-[var(--line)] items-baseline">
            <div className="col-span-12 md:col-span-3 text-[13px] md:text-[14px] text-[var(--muted)]">
              price
            </div>
            <div className="col-span-6 md:col-span-3 md:text-right text-[clamp(22px,2.5vw,34px)] leading-none tracking-[-0.02em] text-[var(--ink)]">
              {freePlan.price}
              <span className="mono text-[13px] text-[var(--muted)] ml-1.5">
                /forever
              </span>
            </div>
            <div className="col-span-6 md:col-span-3 md:text-right text-[clamp(22px,2.5vw,34px)] leading-none tracking-[-0.02em] text-[var(--ink)]">
              {teamPlan.price}
            </div>
            <div className="col-span-12 md:col-span-3 mono text-[12px] text-[var(--muted)] md:pl-4">
              {teamPlan.period}
            </div>
          </div>

          {/* Feature rows in identical order */}
          {freePlan.rows.map((row, idx) => {
            const rightVal = teamPlan.rows[idx]?.value ?? "TODO";
            const addon = site.pricing.addons[idx];
            return (
              <div
                key={row.label}
                className="grid grid-cols-12 gap-4 py-4 md:py-5 border-b border-[var(--line)] items-baseline"
              >
                <div className="col-span-12 md:col-span-3 text-[13px] md:text-[14px] text-[var(--ink)]">
                  {row.label}
                </div>
                <div className="col-span-6 md:col-span-3 md:text-right text-[clamp(16px,1.8vw,26px)] leading-tight text-[var(--ink)]">
                  {row.value}
                </div>
                <div className="col-span-6 md:col-span-3 md:text-right text-[clamp(16px,1.8vw,26px)] leading-tight text-[var(--ink)]">
                  {rightVal}
                </div>
                <div className="col-span-12 md:col-span-3 mono text-[12px] text-[var(--muted)] md:pl-4">
                  {addon ? `${addon.label}: ${addon.value}` : ""}
                </div>
              </div>
            );
          })}

          {/* Minimal ruled CTA row */}
          <div className="grid grid-cols-12 gap-4 pt-10 items-center">
            <div className="hidden md:block md:col-span-3" />
            <div className="col-span-6 md:col-span-3 flex md:justify-end">
              <a
                href={freePlan.ctaHref}
                className="inline-flex items-center justify-center min-h-[44px] px-5 border-l border-r border-[var(--line)] text-[14px] text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
              >
                {freePlan.ctaLabel}
              </a>
            </div>
            <div className="col-span-6 md:col-span-3 flex md:justify-end">
              <a
                href={teamPlan.ctaHref}
                className="inline-flex items-center justify-center min-h-[44px] px-5 border-l border-r border-[var(--line)] text-[14px] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
              >
                {teamPlan.ctaLabel}
              </a>
            </div>
            <div className="hidden md:block md:col-span-3" />
          </div>
        </div>
      </section>
    </>
  );
}
