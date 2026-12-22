"use client";

import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { CopyButton } from "./CopyButton";
import { ScrambleText } from "./ScrambleText";

type SectionLink = {
  readonly label: string;
  readonly href: string;
};

type FullscreenMenuProps = {
  open: boolean;
  onRequestClose: () => void;
  onExited: () => void;
  sections: readonly SectionLink[];
  activeIndex: number;
  isHome: boolean;
  pathname: string;
  resolveHref: (href: string) => string;
  theme: "light" | "dark";
  mounted: boolean;
  onToggleTheme: () => void;
  reducedMotion: boolean;
};

const COLS = 8;
const ROWS = 6;
const TOTAL_BRICKS = COLS * ROWS;

export function FullscreenMenu({
  open,
  onRequestClose,
  onExited,
  sections,
  activeIndex,
  isHome,
  pathname,
  resolveHref,
  theme,
  mounted,
  onToggleTheme,
  reducedMotion,
}: FullscreenMenuProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const brickRefs = useRef<(HTMLDivElement | null)[]>([]);
  const seamRefs = useRef<(HTMLDivElement | null)[]>([]);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const initializedRef = useRef(false);

  // Lock body scroll & close on Escape
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onRequestClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onRequestClose]);

  // Kill active timeline only on unmount so state changes never snap bricks back to opacity 0
  useEffect(() => {
    return () => {
      tlRef.current?.kill();
      tlRef.current = null;
    };
  }, []);

  // Mirrored GSAP brick-morph animation for open and close
  useEffect(() => {
    const bricks = brickRefs.current.filter(Boolean) as HTMLDivElement[];
    const seams = seamRefs.current.filter(Boolean) as HTMLDivElement[];
    const content = contentRef.current;
    const itemNodes = content
      ? Array.from(content.querySelectorAll<HTMLElement>("[data-menu-item]"))
      : [];

    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }

    if (reducedMotion) {
      if (open) {
        gsap.set(bricks, {
          opacity: 1,
          scaleX: 1,
          scaleY: 1,
          x: 0,
          y: 0,
          borderRadius: 0,
        });
        gsap.set(seams, { opacity: 0 });
        gsap.set(itemNodes, { opacity: 1, y: 0 });
        closeBtnRef.current?.focus();
      } else {
        onExited();
      }
      return;
    }

    if (open) {
      // Only reset to starting brick geometry on initial mount; if re-opened mid-close, morph from current state
      if (!initializedRef.current) {
        initializedRef.current = true;
        gsap.set(bricks, {
          opacity: 0,
          scaleX: 0.72,
          scaleY: 0.14,
          x: (index: number) => {
            const row = Math.floor(index / COLS);
            return row % 2 === 0 ? -18 : 18;
          },
          y: -26,
          borderRadius: 2,
          transformOrigin: "center top",
        });
        gsap.set(seams, { opacity: 1 });
        gsap.set(itemNodes, { opacity: 0, y: 20 });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          closeBtnRef.current?.focus();
        },
      });

      tl.to(bricks, {
        opacity: 1,
        scaleX: 1,
        scaleY: 1,
        x: 0,
        y: 0,
        borderRadius: 0,
        duration: 0.56,
        ease: "power3.inOut",
        stagger: {
          amount: 0.42,
          grid: [ROWS, COLS],
          from: "start",
        },
      })
        // Dissolve mortar seams from center outward so bricks fuse into one plane
        .to(
          seams,
          {
            opacity: 0,
            duration: 0.34,
            ease: "power2.out",
            stagger: {
              amount: 0.24,
              grid: [ROWS, COLS],
              from: "center",
            },
          },
          "-=0.28"
        )
        .to(
          itemNodes,
          {
            opacity: 1,
            y: 0,
            duration: 0.44,
            ease: "power3.out",
            stagger: 0.045,
          },
          "-=0.26"
        );

      tlRef.current = tl;
    } else {
      const tl = gsap.timeline({
        onComplete: () => {
          initializedRef.current = false;
          onExited();
        },
      });

      // Exact mirrored reverse: hide items, re-form mortar seams from edges inward, un-morph & retract bricks
      tl.to(itemNodes, {
        opacity: 0,
        y: 20,
        duration: 0.28,
        ease: "power3.in",
        stagger: {
          amount: 0.14,
          from: "end",
        },
      })
        .to(
          seams,
          {
            opacity: 1,
            duration: 0.34,
            ease: "power2.inOut",
            stagger: {
              amount: 0.24,
              grid: [ROWS, COLS],
              from: "edges",
            },
          },
          "-=0.14"
        )
        .to(
          bricks,
          {
            opacity: 0,
            scaleX: 0.72,
            scaleY: 0.14,
            x: (index: number) => {
              const row = Math.floor(index / COLS);
              return row % 2 === 0 ? -18 : 18;
            },
            y: -26,
            borderRadius: 2,
            duration: 0.56,
            ease: "power3.inOut",
            stagger: {
              amount: 0.42,
              grid: [ROWS, COLS],
              from: "end",
            },
          },
          "-=0.26"
        );

      tlRef.current = tl;
    }
  }, [open, onExited, reducedMotion]);

  function handleSectionClick(href: string) {
    onRequestClose();
    if (isHome) {
      const id = href.replace(/^#/, "");
      const target = document.getElementById(id);
      if (target) {
        window.setTimeout(() => {
          target.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start",
          });
        }, reducedMotion ? 0 : 780);
      }
    }
  }

  return (
    <div
      ref={overlayRef}
      id="site-nav-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      className="fixed inset-0 z-50 overflow-hidden"
    >
      {/* Brick-morph layer: 8×6 solid blocks that lock & fuse into a single flat sheet */}
      <div
        aria-hidden="true"
        className="absolute inset-0 grid pointer-events-none"
        style={{
          gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: TOTAL_BRICKS }).map((_, idx) => (
          <div
            key={idx}
            ref={(el) => {
              brickRefs.current[idx] = el;
            }}
            style={{ opacity: reducedMotion ? 1 : 0 }}
            className="relative w-[calc(100%+1px)] h-[calc(100%+1px)] bg-[var(--surface)] will-change-transform"
          >
            {/* Inner seam dissolves smoothly once the bricks lock together */}
            <div
              ref={(el) => {
                seamRefs.current[idx] = el;
              }}
              className="absolute inset-0 border border-[var(--line)] pointer-events-none"
            />
          </div>
        ))}
      </div>

      {/* Fullscreen menu content sitting above fused brick canvas */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col w-full h-full overflow-y-auto"
      >
        {/* Top bar aligned cleanly with navbar height */}
        <div
          data-menu-item
          style={{ opacity: reducedMotion ? 1 : 0 }}
          className="w-full px-4 md:px-6 h-12 flex items-center justify-between border-b border-[var(--line)] shrink-0"
        >
          <div className="flex items-center h-full">
            <Link
              href="/"
              onClick={onRequestClose}
              className="inline-flex items-center h-full pr-5 md:pr-7 text-[15px] md:text-[16px] font-medium tracking-[-0.02em] text-[var(--ink)] hover:text-[var(--signal)] transition-colors whitespace-nowrap"
            >
              <ScrambleText text={site.name} durationMs={720} />
            </Link>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onRequestClose}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-11 h-full text-[var(--ink)] hover:text-[var(--signal)] transition-colors cursor-pointer relative"
            >
              <span
                aria-hidden="true"
                className="block w-5 h-[1.5px] bg-current rotate-45 absolute"
              />
              <span
                aria-hidden="true"
                className="block w-5 h-[1.5px] bg-current -rotate-45 absolute"
              />
            </button>
          </div>

          <div className="flex items-center gap-5 md:gap-7 h-full">
            <Link
              href={site.nav.docsHref}
              onClick={onRequestClose}
              className={`hidden sm:inline-flex items-center h-full text-[14px] whitespace-nowrap transition-colors ${
                pathname === "/docs"
                  ? "text-[var(--signal)] font-medium"
                  : "text-[var(--ink)] hover:text-[var(--signal)]"
              }`}
            >
              <ScrambleText text={`[ ${site.nav.docsLabel} ]`} durationMs={760} />
            </Link>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <ScrambleText
                text={mounted ? (theme === "dark" ? "light" : "dark") : "theme"}
                durationMs={600}
              />
            </button>
          </div>
        </div>

        {/* Main architectural two-column menu body */}
        <div className="flex-1 w-full max-w-[1200px] mx-auto px-6 md:px-8 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Oversized numbered sections */}
          <nav
            aria-label="Full screen sections"
            className="lg:col-span-7 flex flex-col border-t border-[var(--line)]"
          >
            {sections.map((link, idx) => {
              const isActive = isHome && idx === activeIndex;
              return (
                <a
                  key={link.href}
                  data-menu-item
                  style={{ opacity: reducedMotion ? 1 : 0 }}
                  href={resolveHref(link.href)}
                  onClick={(e) => {
                    if (isHome) {
                      e.preventDefault();
                      handleSectionClick(link.href);
                    } else {
                      onRequestClose();
                    }
                  }}
                  className="group flex items-baseline justify-between gap-6 py-4 md:py-5 border-b border-[var(--line)] transition-colors"
                >
                  <div className="flex items-baseline gap-4 md:gap-6">
                    <span
                      className={`mono text-[12px] md:text-[13px] ${
                        isActive ? "text-[var(--signal)]" : "text-[var(--muted)]"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`text-[clamp(26px,4vw,44px)] leading-[1.05] tracking-[-0.02em] font-medium transition-colors ${
                        isActive
                          ? "text-[var(--signal)]"
                          : "text-[var(--ink)] group-hover:text-[var(--signal)]"
                      }`}
                    >
                      <ScrambleText text={link.label} durationMs={720} />
                    </span>
                  </div>
                  <span
                    className={`mono text-[12px] transition-colors ${
                      isActive
                        ? "text-[var(--signal)]"
                        : "text-[var(--muted)] group-hover:text-[var(--ink)]"
                    }`}
                  >
                    {isActive ? "active" : "→"}
                  </span>
                </a>
              );
            })}
          </nav>

          {/* Right: Documentation, packages, quick install */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-10 lg:pt-2">
            <div
              data-menu-item
              style={{ opacity: reducedMotion ? 1 : 0 }}
              className="flex flex-col"
            >
              <span className="mono text-[11px] text-[var(--muted)] mb-3">
                resources
              </span>
              <div className="border-t border-[var(--line)]">
                <Link
                  href={site.nav.docsHref}
                  onClick={onRequestClose}
                  className="flex items-center justify-between min-h-[48px] border-b border-[var(--line)] text-[16px] text-[var(--ink)] hover:text-[var(--signal)] transition-colors"
                >
                  <ScrambleText
                    text={`[ ${site.nav.docsLabel} ]`}
                    durationMs={760}
                  />
                  <span className="mono text-[12px] text-[var(--muted)]">
                    /docs
                  </span>
                </Link>
                <Link
                  href="/use-cases"
                  onClick={onRequestClose}
                  className="flex items-center justify-between min-h-[48px] border-b border-[var(--line)] text-[16px] text-[var(--ink)] hover:text-[var(--signal)] transition-colors"
                >
                  <ScrambleText text="use cases" durationMs={680} />
                  <span className="mono text-[12px] text-[var(--muted)]">
                    /use-cases
                  </span>
                </Link>
                <Link
                  href="/compare"
                  onClick={onRequestClose}
                  className="flex items-center justify-between min-h-[48px] border-b border-[var(--line)] text-[16px] text-[var(--ink)] hover:text-[var(--signal)] transition-colors"
                >
                  <ScrambleText text="compare" durationMs={680} />
                  <span className="mono text-[12px] text-[var(--muted)]">
                    /compare
                  </span>
                </Link>
                {site.footer.social.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onRequestClose}
                    className="flex items-center justify-between min-h-[48px] border-b border-[var(--line)] text-[16px] text-[var(--ink)] hover:text-[var(--signal)] transition-colors"
                  >
                    <ScrambleText text={item.label} durationMs={680} />
                    <span className="mono text-[12px] text-[var(--muted)]">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div
              data-menu-item
              style={{ opacity: reducedMotion ? 1 : 0 }}
              className="flex flex-col gap-3"
            >
              <span className="mono text-[11px] text-[var(--muted)]">
                quick install
              </span>
              <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[2px] p-4 flex flex-col gap-3">
                <code className="mono text-[12px] text-[var(--ink)] break-all">
                  $ {site.hero.quickCommand}
                </code>
                <div className="flex items-center justify-between gap-2">
                  <span className="mono text-[11px] text-[var(--muted)]">
                    0 external embedding API calls
                  </span>
                  <CopyButton value={site.hero.quickCommand} label="copy" />
                </div>
              </div>
            </div>

            <div
              data-menu-item
              style={{ opacity: reducedMotion ? 1 : 0 }}
              className="mono text-[12px] text-[var(--muted)] flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[var(--line)]"
            >
              <span>{site.license} license · open source</span>
              <span>{site.versionNote}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
