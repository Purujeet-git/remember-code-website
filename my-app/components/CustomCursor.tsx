"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

// Base diameter is 96px (largest size) and scaled DOWN so the GPU never upscales a tiny bitmap
const SCALE_DEFAULT = 0.167; // ~16px
const SCALE_LINK = 0.5; // 48px
const SCALE_HEADING = 0.9; // ~86px

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!finePointer || reducedMotion) return;

    document.body.classList.add("has-custom-cursor");
    gsap.set(el, { scale: SCALE_DEFAULT });

    const xTo = gsap.quickTo(el, "x", { duration: 0.22, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.22, ease: "power3.out" });

    let visible = false;
    let currentMode: "default" | "link" | "heading" = "default";

    const getScale = (mode: "default" | "link" | "heading") =>
      mode === "heading"
        ? SCALE_HEADING
        : mode === "link"
        ? SCALE_LINK
        : SCALE_DEFAULT;

    const setScaleForMode = (mode: "default" | "link" | "heading") => {
      if (mode === currentMode) return;
      currentMode = mode;
      gsap.to(el, {
        scale: getScale(mode),
        duration: 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const detectMode = (
      target: EventTarget | null
    ): "default" | "link" | "heading" => {
      const node = target as HTMLElement | null;
      if (!node || typeof node.closest !== "function") return "default";
      if (node.closest("h1, h2, h3")) return "heading";
      if (
        node.closest(
          'a, button, [role="button"], [role="tab"], input, select, textarea, label'
        )
      ) {
        return "link";
      }
      return "default";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!visible) {
        visible = true;
        gsap.set(el, { x: e.clientX, y: e.clientY, opacity: 1 });
      } else {
        xTo(e.clientX);
        yTo(e.clientY);
      }
      setScaleForMode(detectMode(e.target));
    };

    const onLeave = () => {
      visible = false;
      gsap.to(el, { opacity: 0, duration: 0.2, overwrite: "auto" });
    };

    const onDown = () => {
      gsap.to(el, {
        scale: getScale(currentMode) * 0.82,
        duration: 0.15,
        ease: "power2.out",
      });
    };

    const onUp = () => {
      gsap.to(el, {
        scale: getScale(currentMode),
        duration: 0.25,
        ease: "power3.out",
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-24 h-24 -ml-12 -mt-12 mix-blend-difference pointer-events-none z-[100] opacity-0 hidden md:block"
    >
      <svg
        width="96"
        height="96"
        viewBox="0 0 96 96"
        fill="none"
        className="w-full h-full block"
      >
        <circle cx="48" cy="48" r="46" fill="#ffffff" />
      </svg>
    </div>
  );
}
