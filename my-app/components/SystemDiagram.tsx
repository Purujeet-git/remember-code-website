"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function SystemDiagram() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sentinelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (reducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-step-index"));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 }
    );

    for (const el of sentinelRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [reducedMotion]);

  const nodes = site.system.nodes;
  const activeNode = nodes[activeIndex] ?? nodes[0];

  function handleKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (idx + 1) % nodes.length;
      setActiveIndex(next);
      stepRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (idx - 1 + nodes.length) % nodes.length;
      setActiveIndex(prev);
      stepRefs.current[prev]?.focus();
    }
  }

  return (
    <section id="system" className="section-band">
      <div className="container-grid">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-6 md:gap-x-8 mb-12">
          <div className="md:col-span-4">
            <h2 className="heading-section text-[var(--ink)]">
              {site.system.heading}
            </h2>
          </div>
          <div className="md:col-span-8 flex flex-col gap-3">
            <p className="text-[17px] text-[var(--muted)] max-w-[58ch]">
              {site.system.subtitle}
            </p>
            <p className="mono text-[12px] text-[var(--muted)]">
              click any node or scroll through the stages below. feedback loops directly back to intent.
            </p>
          </div>
        </div>

        {/* Desktop horizontal connected SVG loop + semantic ordered list */}
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 130"
            preserveAspectRatio="none"
            className="hidden md:block w-full h-[56px] mb-[-8px] overflow-visible pointer-events-none"
          >
            {/* Main horizontal spine connecting 5 nodes */}
            <line
              x1="100"
              y1="26"
              x2="900"
              y2="26"
              stroke="var(--line)"
              strokeWidth="1.5"
            />
            {/* Active progress segment */}
            <line
              x1="100"
              y1="26"
              x2={100 + activeIndex * 200}
              y2="26"
              stroke="var(--signal)"
              strokeWidth="2"
              className="diagram-flow-line"
            />
            {/* Node anchors */}
            {nodes.map((node, i) => {
              const cx = 100 + i * 200;
              const isActive = reducedMotion || i <= activeIndex;
              return (
                <circle
                  key={node.id}
                  cx={cx}
                  cy="26"
                  r={i === activeIndex ? 6 : 4}
                  fill={isActive ? "var(--signal)" : "var(--surface)"}
                  stroke={isActive ? "var(--signal)" : "var(--line)"}
                  strokeWidth="1.5"
                />
              );
            })}
            {/* Arrowheads along top spine */}
            {[200, 400, 600, 800].map((x) => (
              <path
                key={x}
                d={`M${x - 5} 21 L${x + 2} 26 L${x - 5} 31`}
                fill="none"
                stroke={
                  reducedMotion || x / 200 <= activeIndex
                    ? "var(--signal)"
                    : "var(--line)"
                }
                strokeWidth="1.5"
              />
            ))}
          </svg>

          <ol className="grid grid-cols-1 md:grid-cols-5 gap-3 list-none p-0 m-0">
            {nodes.map((node, idx) => {
              const isActive = idx === activeIndex;
              const isHighlighted = reducedMotion || isActive;
              return (
                <li key={node.id} className="relative flex flex-col">
                  <button
                    ref={(el) => {
                      stepRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => setActiveIndex(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={`text-left w-full h-full p-4 rounded-[2px] border transition-colors cursor-pointer bg-[var(--surface)] ${
                      isActive && !reducedMotion
                        ? "border-[var(--signal)]"
                        : isHighlighted && reducedMotion
                        ? "border-[var(--line)]"
                        : "border-[var(--line)] hover:border-[var(--ink)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`mono text-[12px] ${
                          isActive ? "text-[var(--signal)] font-medium" : "text-[var(--muted)]"
                        }`}
                      >
                        {node.stage}
                      </span>
                      <span
                        className={`mono text-[11px] px-1.5 py-0.5 rounded-[2px] border ${
                          isActive
                            ? "border-[var(--signal)] text-[var(--signal)]"
                            : "border-[var(--line)] text-[var(--muted)]"
                        }`}
                      >
                        {node.detail}
                      </span>
                    </div>
                    <div className="heading-sub text-[var(--ink)] mb-1">
                      {node.label}
                    </div>
                    {/* Always render descriptions in DOM so no-JS & reduced-motion readers see all 5 */}
                    <p className="text-[14px] text-[var(--muted)] md:hidden mt-2">
                      {node.description}
                    </p>
                    <code className="mono text-[11px] text-[var(--muted)] block mt-2 md:hidden break-all">
                      {node.command}
                    </code>
                    {reducedMotion && (
                      <>
                        <p className="hidden md:block text-[13px] text-[var(--muted)] mt-2">
                          {node.description}
                        </p>
                        <code className="hidden md:block mono text-[11px] text-[var(--signal)] mt-2 break-all">
                          {node.command}
                        </code>
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Return feedback loop connector (desktop) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 56"
            preserveAspectRatio="none"
            className="hidden md:block w-full h-[56px] overflow-visible pointer-events-none"
          >
            <path
              d="M 900 0 L 900 34 Q 900 42 892 42 L 108 42 Q 100 42 100 34 L 100 4"
              fill="none"
              stroke="var(--line)"
              strokeWidth="1.5"
            />
            <path
              d="M 900 0 L 900 34 Q 900 42 892 42 L 108 42 Q 100 42 100 34 L 100 4"
              fill="none"
              stroke="var(--signal)"
              strokeWidth="1.75"
              className={
                activeIndex === 4 || reducedMotion
                  ? "diagram-flow-line"
                  : "opacity-40"
              }
            />
            <path
              d="M 94 11 L 100 2 L 106 11"
              fill="none"
              stroke="var(--signal)"
              strokeWidth="1.75"
            />
            <rect
              x="390"
              y="31"
              width="220"
              height="22"
              rx="2"
              fill="var(--bg)"
            />
          </svg>
          <div className="hidden md:flex justify-center -mt-[26px] relative z-10 pointer-events-none">
            <span className="mono text-[12px] text-[var(--signal)] bg-[var(--bg)] px-3">
              feedback → intent (local memory loop)
            </span>
          </div>
          {/* Mobile return loop note */}
          <div className="flex md:hidden items-center gap-2 mt-4 mono text-[12px] text-[var(--signal)]">
            <span aria-hidden="true">↺</span>
            <span>05 feedback loops back to 01 intent</span>
          </div>
        </div>

        {/* Active node detail readout (hidden under reduced motion since cards show everything) */}
        {!reducedMotion && (
          <div className="hidden md:grid md:grid-cols-12 gap-8 mt-8 bg-[var(--surface)] border border-[var(--line)] rounded-[2px] p-6">
            <div className="md:col-span-4 flex flex-col gap-2">
              <span className="mono text-[12px] text-[var(--signal)]">
                stage {activeNode.stage} · {activeNode.detail}
              </span>
              <div className="heading-section text-[var(--ink)]">
                {activeNode.label}
              </div>
              <code className="mono text-[12px] text-[var(--muted)] mt-1 break-all">
                {activeNode.command}
              </code>
            </div>
            <div className="md:col-span-8 flex flex-col justify-between gap-4">
              <p className="text-[17px] text-[var(--ink)] max-w-[60ch]">
                {activeNode.description}
              </p>
              <div className="flex items-center gap-2 pt-2 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + nodes.length) % nodes.length)
                  }
                  className="mono text-[12px] px-3 min-h-[36px] border border-[var(--line)] rounded-[2px] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                >
                  ← prev
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % nodes.length)}
                  className="mono text-[12px] px-3 min-h-[36px] border border-[var(--line)] rounded-[2px] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                >
                  next →
                </button>
                <span className="mono text-[12px] text-[var(--muted)] ml-auto">
                  {activeIndex + 1} / {nodes.length}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Lightweight scroll markers to advance active node without hijacking scrolling */}
        {!reducedMotion && (
          <div className="sr-only" aria-hidden="true">
            {nodes.map((node, idx) => (
              <div
                key={node.id}
                data-step-index={idx}
                ref={(el) => {
                  sentinelRefs.current[idx] = el;
                }}
              />
            ))}
          </div>
        )}

        {/* No-JS semantic fallback */}
        <noscript>
          <div className="mt-6 border border-[var(--line)] bg-[var(--surface)] p-6 rounded-[2px]">
            <ol className="flex flex-col gap-3 list-decimal pl-5 text-[15px] text-[var(--ink)]">
              {nodes.map((node) => (
                <li key={node.id}>
                  <strong>{node.label}</strong> ({node.detail}): {node.description}
                </li>
              ))}
            </ol>
          </div>
        </noscript>
      </div>
    </section>
  );
}
