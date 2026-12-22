"use client";

import gsap from "gsap";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { site } from "@/content/site";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function Problem() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    const target = el.querySelector<HTMLElement>("[data-problem-reveal]");
    if (!target) return;
    gsap.set(target, { y: 28, opacity: 0 });

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          gsap.to(target, {
            y: 0,
            opacity: 1,
            duration: 1.05,
            ease: "power3.out",
          });
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      gsap.killTweensOf(target);
    };
  }, [reducedMotion]);

  const [firstParagraph] = site.problem.paragraphs;

  return (
    <section
      id="problem"
      ref={sectionRef}
      aria-labelledby="problem-heading"
      className="border-t border-[var(--line)] min-h-[clamp(420px,68svh,680px)] flex flex-col justify-center px-4 md:px-6 py-[clamp(40px,6vw,72px)]"
    >
      <div data-problem-reveal className="flow-root w-full">
        <h2
          id="problem-heading"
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
            {site.problem.heading}
          </span>
        </h2>

        <p
          className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.09] w-full"
          style={{ fontSize: "clamp(26px, 4.1vw, 62px)" }}
        >
          {firstParagraph}
        </p>
      </div>
    </section>
  );
}
