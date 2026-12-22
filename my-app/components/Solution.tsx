"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { ShiftTransition } from "./ShiftTransition";

gsap.registerPlugin(ScrollTrigger);

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function Solution() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  // Continuous scroll-linked upward flow: text rises from below as you enter and continues flowing up as you scroll down
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    const target = el.querySelector<HTMLElement>("[data-solution-flow]");
    if (!target) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        target,
        { y: 110, opacity: 1 },
        {
          y: -90,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 95%",
            end: "bottom top",
            scrub: 1.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <>
      <section
        id="shift"
        ref={sectionRef}
        aria-labelledby="shift-heading"
        className="shift-white-band relative border-t border-[var(--line)] min-h-[clamp(620px,92svh,900px)] flex flex-col justify-center px-4 md:px-6 pt-[clamp(64px,10vw,120px)] pb-[clamp(220px,34svh,340px)] overflow-hidden"
      >
        <div
          data-solution-flow
          className="flow-root w-full will-change-transform"
        >
          <h2
            id="shift-heading"
            className="md:float-left md:w-[38%] md:pr-6 md:h-[clamp(28px,4.3vw,66px)] md:flex md:items-end mb-4 md:mb-0 text-[14px] md:text-[15px] leading-none tracking-[-0.01em] text-[var(--ink)] font-normal select-none"
          >
            <span
              aria-hidden="true"
              className="hidden md:block w-px h-full bg-[var(--line)] shrink-0"
            />
            <span
              aria-hidden="true"
              className="hidden md:block w-[42%] shrink-0"
            />
            <span
              aria-hidden="true"
              className="hidden md:block w-px h-full bg-[var(--line)] shrink-0"
            />
            <span className="md:pl-2.5 md:pb-[0.12em] whitespace-nowrap">
              {site.solution.heading}
            </span>
          </h2>

          <p
            className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.09] w-full"
            style={{ fontSize: "clamp(26px, 4.1vw, 62px)" }}
          >
            {site.solution.text}
          </p>
        </div>
      </section>
      <ShiftTransition direction="in" />
    </>
  );
}
