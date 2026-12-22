"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Visually balanced lowercase & technical glyphs to minimize horizontal jitter
const SCRAMBLE_CHARS = "acemnorsuvwxz0123456789/\\-_+*=";
const FIXED_CHARS = new Set([" ", "[", "]", "-", "/", "·", "&", "."]);
const FRAME_INTERVAL_MS = 55;

export function useScramble(text: string, durationMs = 780) {
  const [scrambled, setScrambled] = useState<string | null>(null);
  const frameRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const trigger = useCallback(
    (targetText?: string) => {
      const nextText = targetText ?? text;
      if (typeof window === "undefined") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        stop();
        setScrambled(null);
        return;
      }

      stop();
      const start = performance.now();
      let lastSwap = 0;
      const len = nextText.length;

      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / durationMs, 1);

        if (progress < 1 && now - lastSwap < FRAME_INTERVAL_MS) {
          frameRef.current = window.requestAnimationFrame(tick);
          return;
        }
        lastSwap = now;

        const resolvedCount = Math.floor(progress * (len + 2));

        let next = "";
        for (let i = 0; i < len; i++) {
          const ch = nextText[i];
          if (FIXED_CHARS.has(ch) || i < resolvedCount - 2) {
            next += ch;
          } else if (i < resolvedCount + 4 || progress < 0.4) {
            const randIdx = Math.floor(Math.random() * SCRAMBLE_CHARS.length);
            next += SCRAMBLE_CHARS[randIdx];
          } else {
            next += ch;
          }
        }

        setScrambled(next);

        if (progress < 1) {
          frameRef.current = window.requestAnimationFrame(tick);
        } else {
          setScrambled(null);
          frameRef.current = null;
        }
      };

      frameRef.current = window.requestAnimationFrame(tick);
    },
    [durationMs, stop, text]
  );

  useEffect(() => {
    return () => stop();
  }, [stop]);

  return { display: scrambled ?? text, trigger };
}

type ScrambleTextProps = {
  text: string;
  className?: string;
  durationMs?: number;
};

export function ScrambleText({
  text,
  className = "",
  durationMs = 780,
}: ScrambleTextProps) {
  const { display, trigger } = useScramble(text, durationMs);

  return (
    <span
      className={`inline-block whitespace-pre ${className}`}
      onMouseEnter={() => trigger()}
      onFocus={() => trigger()}
      aria-label={text}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
