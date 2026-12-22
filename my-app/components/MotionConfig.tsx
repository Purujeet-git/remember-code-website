"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

export function MotionConfig() {
  useEffect(() => {
    gsap.ticker.lagSmoothing(500, 33);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    if (reducedMotion || !finePointer) {
      ScrollTrigger.refresh();
      return;
    }

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let isTicking = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const clampY = (y: number) => Math.min(maxScroll(), Math.max(0, y));

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.35) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        ScrollTrigger.update();
        isTicking = false;
        gsap.ticker.remove(tick);
        return;
      }

      // Calm, slower exponential damping (~0.075 per 60Hz frame)
      currentY += diff * 0.075;
      window.scrollTo(0, currentY);
      ScrollTrigger.update();
    };

    const startTick = () => {
      if (isTicking) return;
      isTicking = true;
      gsap.ticker.add(tick);
    };

    const isInsideScrollable = (el: EventTarget | null): boolean => {
      let node = el as HTMLElement | null;
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node);
        const overflowY = style.overflowY;
        if (
          (overflowY === "auto" || overflowY === "scroll") &&
          node.scrollHeight > node.clientHeight + 1
        ) {
          return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      // Preserve browser zoom, overlays with locked body scroll, and nested scrollable panels
      if (e.ctrlKey || e.metaKey) return;
      if (document.body.style.overflow === "hidden") return;
      if (isInsideScrollable(e.target)) return;

      e.preventDefault();
      // Slightly slower wheel multiplier (0.72) for unhurried editorial pacing
      const delta =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
          ? e.deltaY * window.innerHeight
          : e.deltaY;

      targetY = clampY(targetY + delta * 0.72);
      startTick();
    };

    // Sync if user drags scrollbar, uses keyboard arrows/PageDown, or jumps via hash
    const onNativeScroll = () => {
      if (!isTicking) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    // Smoothly intercept in-page anchor clicks (#problem, #shift, #setup, etc.)
    const onAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        'a[href^="#"]'
      );
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") {
        if (hash === "#") {
          e.preventDefault();
          targetY = 0;
          startTick();
        }
        return;
      }
      const targetEl = document.getElementById(hash.slice(1));
      if (!targetEl) return;
      e.preventDefault();
      const top =
        targetEl.getBoundingClientRect().top + window.scrollY - 48;
      targetY = clampY(top);
      startTick();
    };

    const onResize = () => {
      targetY = clampY(targetY);
      currentY = clampY(currentY);
      ScrollTrigger.refresh();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("click", onAnchorClick);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", onAnchorClick);
    };
  }, []);

  return null;
}
