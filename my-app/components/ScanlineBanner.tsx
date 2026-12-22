"use client";

import { useEffect, useRef } from "react";

export type ScanlineBannerProps = {
  text?: string;
  cell?: number;
  speed?: number;
  radius?: number;
  decay?: number;
  ink?: string;
  background?: string;
  glitchColor?: string;
  fillHeight?: boolean;
  className?: string;
};

const ROWS = 30;
const GLITCH_INTERVAL_MS = 1000 / 15; // ~15 Hz crunchy glitch updates

// Stable deterministic pseudo-random value in [0, 1)
function hash(x: number, y: number, seed = 0): number {
  let n =
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Box blur with horizontal radius 8 and vertical radius 3
function boxBlur(
  src: Float32Array,
  cols: number,
  rows: number,
  radiusX: number,
  radiusY: number
): Float32Array {
  const temp = new Float32Array(cols * rows);
  const out = new Float32Array(cols * rows);

  // Horizontal pass
  for (let y = 0; y < rows; y++) {
    const rowOff = y * cols;
    for (let x = 0; x < cols; x++) {
      let sum = 0;
      let count = 0;
      const x0 = Math.max(0, x - radiusX);
      const x1 = Math.min(cols - 1, x + radiusX);
      for (let sx = x0; sx <= x1; sx++) {
        sum += src[rowOff + sx];
        count++;
      }
      temp[rowOff + x] = sum / count;
    }
  }

  // Vertical pass
  for (let y = 0; y < rows; y++) {
    const y0 = Math.max(0, y - radiusY);
    const y1 = Math.min(rows - 1, y + radiusY);
    const count = y1 - y0 + 1;
    for (let x = 0; x < cols; x++) {
      let sum = 0;
      for (let sy = y0; sy <= y1; sy++) {
        sum += temp[sy * cols + x];
      }
      out[y * cols + x] = sum / count;
    }
  }

  return out;
}

// Build cols x ROWS field `v` directly using the specified core formula
function buildMaskField(text: string, cols: number): Float32Array {
  const off = document.createElement("canvas");
  off.width = cols;
  off.height = ROWS;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  const field = new Float32Array(cols * ROWS);
  if (!ctx || cols <= 0) return field;

  const safeText = text || "REMEMBER";

  ctx.clearRect(0, 0, cols, ROWS);
  ctx.font = '900 18px "Arial Black", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";

  const measured = Math.max(1, ctx.measureText(safeText).width);
  ctx.save();
  ctx.translate(cols / 2, ROWS / 2);
  ctx.scale((cols * 0.85) / measured, 1);
  ctx.fillText(safeText, 0, 0);
  ctx.restore();

  const data = ctx.getImageData(0, 0, cols, ROWS).data;
  const sharp = new Float32Array(cols * ROWS);
  for (let i = 0; i < cols * ROWS; i++) {
    sharp[i] = data[i * 4 + 3] / 255;
  }

  const halo = boxBlur(sharp, cols, ROWS, 8, 3);

  for (let y = 0; y < ROWS; y++) {
    const slit = y === 15 ? 0.05 : y === 12 || y === 18 ? 0.2 : 1;
    const rowOff = y * cols;
    for (let x = 0; x < cols; x++) {
      const idx = rowOff + x;
      field[idx] = slit * Math.max(sharp[idx], halo[idx] * 0.7);
    }
  }

  return field;
}

export function ScanlineBanner({
  text = "REMEMBER",
  cell = 10,
  speed = 6,
  radius = 150,
  decay = 600,
  ink = "#EEF0F4",
  background = "#10141D",
  glitchColor = "#7B93FF",
  fillHeight = false,
  className = "",
}: ScanlineBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseCell = Math.max(4, Math.round(cell));

    const reducedMotionMQ = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let reducedMotion = reducedMotionMQ.matches;

    let cssWidth = Math.max(200, Math.floor(container.clientWidth));
    let cssHeight =
      fillHeight && container.clientHeight > 0
        ? Math.floor(container.clientHeight)
        : ROWS * baseCell;
    let rowH = cssHeight / ROWS;
    let cellW = fillHeight ? Math.max(6, Math.round(rowH * 0.85)) : baseCell;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cols = Math.max(1, Math.ceil(cssWidth / cellW));

    let vField = buildMaskField(text, cols);
    let baseHeights = new Uint8Array(cols * ROWS);
    let disturbance = new Float32Array(cols * ROWS);
    let hasDisturbance = false;

    let elapsedSec = 0;
    let glitchAccumMs = 0;
    let glitchTick = 0;
    let lastTime = performance.now();
    let needsDraw = true;
    let isVisible = true;
    let rafId: number | null = null;
    let destroyed = false;

    function rebuildBaseHeights() {
      baseHeights = new Uint8Array(cols * ROWS);
      for (let y = 0; y < ROWS; y++) {
        const rowOff = y * cols;
        for (let src = 0; src < cols; src++) {
          const v = vField[rowOff + src];
          let h = 0;
          if (v > 0.6) {
            h = 8;
          } else if (v > 0.04 && hash(src, y) < v * 3) {
            h = Math.max(1, Math.round(v * 6));
          }
          baseHeights[rowOff + src] = h;
        }
      }
    }

    function configureCanvas() {
      if (!container || !canvas || !ctx) return;
      cssWidth = Math.max(200, Math.floor(container.clientWidth));
      cssHeight =
        fillHeight && container.clientHeight > 0
          ? Math.floor(container.clientHeight)
          : ROWS * baseCell;
      rowH = cssHeight / ROWS;
      cellW = fillHeight ? Math.max(6, Math.round(rowH * 0.85)) : baseCell;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cols = Math.max(1, Math.ceil(cssWidth / cellW));

      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      vField = buildMaskField(text, cols);
      rebuildBaseHeights();
      disturbance = new Float32Array(cols * ROWS);
      hasDisturbance = false;
      needsDraw = true;
    }

    configureCanvas();

    function applyPointer(clientX: number, clientY: number) {
      if (reducedMotion || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      if (
        px < -radius ||
        px > rect.width + radius ||
        py < -radius ||
        py > rect.height + radius
      ) {
        return;
      }

      const r = Math.max(1, radius);
      const minX = Math.max(0, Math.floor((px - r) / cellW));
      const maxX = Math.min(cols - 1, Math.ceil((px + r) / cellW));
      const minY = Math.max(0, Math.floor((py - r) / rowH));
      const maxY = Math.min(ROWS - 1, Math.ceil((py + r) / rowH));

      for (let y = minY; y <= maxY; y++) {
        const cy = y * rowH + rowH / 2;
        const dy = cy - py;
        const rowOff = y * cols;
        for (let x = minX; x <= maxX; x++) {
          const cx = x * cellW + cellW / 2;
          const dx = cx - px;
          const dist = Math.hypot(dx, dy);
          if (dist < r) {
            const strength = 1 - dist / r;
            const val = Math.min(1, strength * 1.1);
            const idx = rowOff + x;
            if (val > disturbance[idx]) {
              disturbance[idx] = val;
              hasDisturbance = true;
              needsDraw = true;
            }
          }
        }
      }
    }

    function draw() {
      if (!ctx) return;

      ctx.fillStyle = background;
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      const period = cols + 12;
      const periodPx = period * cellW;
      // Continuous smooth sub-pixel marquee scroll to the right
      const offsetPx =
        reducedMotion || speed <= 0 ? 0 : (elapsedSec * speed * cellW) % periodPx;

      for (let y = 0; y < ROWS; y++) {
        const rowOff = y * cols;

        let maxRowDist = 0;
        if (hasDisturbance) {
          for (let x = 0; x < cols; x++) {
            const d = disturbance[rowOff + x];
            if (d > maxRowDist) maxRowDist = d;
          }
        }

        const shiftPx =
          maxRowDist > 0.06
            ? Math.round((hash(y, glitchTick, 31) * 2 - 1) * maxRowDist * 6) *
              cellW
            : 0;

        for (let src = 0; src < cols; src++) {
          const rawX =
            (((src * cellW + offsetPx + shiftPx) % periodPx) + periodPx) %
            periodPx;
          const drawPositions =
            rawX > periodPx - cellW ? [rawX, rawX - periodPx] : [rawX];

          for (let p = 0; p < drawPositions.length; p++) {
            const xPx = drawPositions[p];
            if (xPx + cellW <= 0 || xPx >= cssWidth) continue;

            const screenCol = Math.min(
              cols - 1,
              Math.max(0, Math.floor((xPx + cellW * 0.5) / cellW))
            );
            const d = hasDisturbance ? disturbance[rowOff + screenCol] : 0;

            let h = baseHeights[rowOff + src];

            if (d > 0.04) {
              const gn = hash(screenCol, y, glitchTick * 17 + 5);
              if (gn < d * 0.38) {
                h = 0;
              } else if (gn > 1 - d * 0.32) {
                h = 8;
              }
            }

            if (h > 0) {
              const scaledH = Math.max(1 / dpr, (h / 10) * rowH);
              ctx.fillStyle = d > 0.06 ? glitchColor : ink;
              ctx.fillRect(
                xPx,
                y * rowH + (rowH - scaledH) / 2,
                cellW + 0.5,
                scaledH
              );
            }
          }
        }
      }

      needsDraw = false;
    }

    function frame(now: number) {
      if (destroyed) return;
      const dtMs = Math.min(now - lastTime, 100);
      lastTime = now;

      if (isVisible && !reducedMotion) {
        if (speed > 0) {
          elapsedSec += dtMs / 1000;
          needsDraw = true;
        }

        if (hasDisturbance) {
          const drop = dtMs / Math.max(1, decay);
          let active = false;
          for (let i = 0; i < disturbance.length; i++) {
            const next = disturbance[i] - drop;
            if (next > 0.005) {
              disturbance[i] = next;
              active = true;
            } else {
              disturbance[i] = 0;
            }
          }
          hasDisturbance = active;

          glitchAccumMs += dtMs;
          if (glitchAccumMs >= GLITCH_INTERVAL_MS) {
            glitchAccumMs %= GLITCH_INTERVAL_MS;
            glitchTick = (glitchTick + 1) | 0;
            needsDraw = true;
          } else if (!active) {
            needsDraw = true;
          }
        }
      }

      if (needsDraw) {
        draw();
      }

      rafId = isVisible ? window.requestAnimationFrame(frame) : null;
    }

    function ensureLoop() {
      if (destroyed || !isVisible || rafId !== null) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }

    draw();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (destroyed) return;
        vField = buildMaskField(text, cols);
        rebuildBaseHeights();
        needsDraw = true;
        if (reducedMotion) {
          draw();
        } else {
          ensureLoop();
        }
      });
    }

    const resizeObserver = new ResizeObserver(() => {
      configureCanvas();
      if (reducedMotion) {
        draw();
      } else {
        ensureLoop();
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) {
          if (reducedMotion) {
            draw();
          } else {
            ensureLoop();
          }
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      applyPointer(e.clientX, e.clientY);
      ensureLoop();
    };
    const onPointerDown = (e: PointerEvent) => {
      applyPointer(e.clientX, e.clientY);
      ensureLoop();
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        applyPointer(e.touches[0].clientX, e.touches[0].clientY);
        ensureLoop();
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        applyPointer(e.touches[0].clientX, e.touches[0].clientY);
        ensureLoop();
      }
    };
    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        disturbance.fill(0);
        hasDisturbance = false;
        needsDraw = true;
        draw();
      } else {
        ensureLoop();
      }
    };

    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerdown", onPointerDown, { passive: true });
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });
    reducedMotionMQ.addEventListener("change", onReducedMotionChange);

    if (!reducedMotion) {
      ensureLoop();
    }

    return () => {
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      reducedMotionMQ.removeEventListener("change", onReducedMotionChange);
    };
  }, [text, cell, speed, radius, decay, ink, background, glitchColor, fillHeight]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden ${className}`}
      style={{ backgroundColor: background }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={text}
        className="block w-full h-full touch-pan-y select-none"
      />
    </div>
  );
}
