"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

// Matches the staggered 4-column × 4-row horizontal louver wipe from the reference video:
// Column 2 (index 1) leads, then Column 4 (index 3), Column 1 (index 0), Column 3 (index 2).
const COL_OFFSETS = [0.24, 0.0, 0.34, 0.14] as const;
const COLS = 4;
const ROWS = 4;
const ROW_STAGGER = 0.09;
const BAR_SPAN = 0.38;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function ShiftTransition({
  direction = "in",
  tone = "blue",
  overlap = true,
}: {
  direction?: "in" | "out";
  tone?: "blue" | "sand";
  overlap?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<(HTMLDivElement | null)[]>([]);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (reducedMotion) {
      barRefs.current.forEach((bar) => {
        if (bar) bar.style.transform = "scaleY(1)";
      });
      return;
    }

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      const startY = vh * 0.96;
      const endY = vh * 0.16;
      const progress = clamp((startY - rect.top) / Math.max(startY - endY, 1), 0, 1);

      for (let col = 0; col < COLS; col++) {
        for (let row = 0; row < ROWS; row++) {
          const bar = barRefs.current[col * ROWS + row];
          if (!bar) continue;
          // Bottom row (row = 3) fills first, progressing upward to row = 0
          const barStart = COL_OFFSETS[col] + (ROWS - 1 - row) * ROW_STAGGER;
          const local = clamp((progress - barStart) / BAR_SPAN, 0, 1);
          bar.style.transform = `scaleY(${local.toFixed(4)})`;
        }
      }
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reducedMotion]);

  // "in": grows colored 4×4 louver blocks upward into the colored band
  // "out": grows page --bg 4×4 louver blocks upward back out of the colored band
  const bandClass =
    tone === "sand" ? "bg-[var(--band-sand)]" : "bg-[var(--band-blue)]";
  const behindClass = overlap
    ? "bg-transparent"
    : direction === "out"
    ? bandClass
    : "bg-[var(--bg)]";
  const barClass = direction === "out" ? "bg-[var(--bg)]" : bandClass;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative z-20 w-full h-[clamp(180px,34svh,340px)] grid grid-cols-4 overflow-hidden pointer-events-none select-none ${
        overlap ? "-mt-[clamp(180px,34svh,340px)]" : "-mt-px"
      } ${behindClass}`}
    >
      {Array.from({ length: COLS }).map((_, col) => (
        <div key={col} className="grid grid-rows-4 h-full w-full">
          {Array.from({ length: ROWS }).map((_, row) => (
            <div key={row} className="relative h-full w-full overflow-hidden">
              <div
                ref={(el) => {
                  barRefs.current[col * ROWS + row] = el;
                }}
                style={{
                  transform: reducedMotion ? "scaleY(1)" : "scaleY(0)",
                  transformOrigin: "bottom center",
                }}
                className={`w-[calc(100%+1px)] h-[calc(100%+1px)] will-change-transform ${barClass}`}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
