"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { site } from "@/content/site";
import { FullscreenMenu } from "./FullscreenMenu";
import { useScramble } from "./ScrambleText";

function ScrambleLabel({
  text,
  durationMs = 740,
}: {
  text: string;
  durationMs?: number;
}) {
  const { display, trigger } = useScramble(text, durationMs);
  return (
    <span
      className="inline-flex items-center h-full whitespace-pre"
      onMouseEnter={() => trigger()}
      onFocus={() => trigger()}
      aria-label={text}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  );
}

function subscribeTheme(cb: () => void) {
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => {
    observer.disconnect();
    mq.removeEventListener("change", cb);
  };
}

function getThemeSnapshot(): "light" | "dark" {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

const emptySubscribe = () => () => {};

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [trackOffset, setTrackOffset] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [onBlueBand, setOnBlueBand] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const viewportRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  const sections = site.nav.links;

  const updateScrollSync = useCallback(() => {
    if (!isHome) return;

    const scrollY = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    setScrollProgress(
      docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0
    );

    // Match navbar background seamlessly while scrolled over the cobalt blue #commands band
    const commandsEl = document.getElementById("commands");
    if (commandsEl) {
      const botRect = commandsEl.getBoundingClientRect();
      setOnBlueBand(botRect.top <= 48 && botRect.bottom >= 24);
    } else {
      setOnBlueBand(false);
    }

    const sectionEls = sections.map((link) => {
      const id = link.href.replace(/^#/, "");
      return document.getElementById(id);
    });

    const anchorY = scrollY + window.innerHeight * 0.3;

    const starts: number[] = [];
    for (let i = 0; i < sectionEls.length; i++) {
      const el = sectionEls[i];
      if (!el) {
        starts.push(i === 0 ? 0 : starts[i - 1] + 800);
        continue;
      }
      starts.push(el.getBoundingClientRect().top + scrollY);
    }

    let continuousIdx = 0;
    if (anchorY <= starts[0]) {
      continuousIdx = 0;
    } else {
      let found = false;
      for (let i = 0; i < starts.length - 1; i++) {
        if (anchorY >= starts[i] && anchorY < starts[i + 1]) {
          const span = Math.max(starts[i + 1] - starts[i], 1);
          continuousIdx = i + (anchorY - starts[i]) / span;
          found = true;
          break;
        }
      }
      if (!found) {
        continuousIdx = starts.length - 1;
      }
    }

    const nearestIdx = Math.min(
      sections.length - 1,
      Math.max(0, Math.round(continuousIdx))
    );
    setActiveIndex(nearestIdx);

    const trackEl = trackRef.current;
    const viewportEl = viewportRef.current;
    if (!trackEl || !viewportEl) return;

    const maxScroll = Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);
    if (maxScroll === 0) {
      setTrackOffset(0);
      return;
    }

    if (reducedMotion) {
      const targetItem = itemRefs.current[nearestIdx];
      const rawOffset = targetItem ? targetItem.offsetLeft : 0;
      setTrackOffset(Math.min(maxScroll, Math.max(0, rawOffset)));
      return;
    }

    const low = Math.floor(continuousIdx);
    const high = Math.min(sections.length - 1, low + 1);
    const frac = continuousIdx - low;

    const lowOffset = itemRefs.current[low]?.offsetLeft ?? 0;
    const highOffset = itemRefs.current[high]?.offsetLeft ?? lowOffset;
    const interpolated = lowOffset + (highOffset - lowOffset) * frac;

    setTrackOffset(Math.min(maxScroll, Math.max(0, interpolated)));
  }, [isHome, reducedMotion, sections]);

  useEffect(() => {
    if (!isHome) return;

    let rafId: number | null = null;
    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateScrollSync();
      });
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(document.documentElement);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resizeObserver.disconnect();
    };
  }, [isHome, updateScrollSync]);

  const openMenu = useCallback(() => {
    setMenuMounted(true);
    setMenuOpen(true);
  }, []);

  const requestCloseMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const handleMenuExited = useCallback(() => {
    setMenuMounted(false);
    triggerRef.current?.focus();
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("rc-theme", next);
    } catch {
      // ignore storage errors
    }
  }

  const resolveHref = useCallback(
    (href: string) => (isHome ? href : `/${href}`),
    [isHome]
  );

  return (
    <>
      <header
        data-on-blue={isHome && onBlueBand ? "true" : undefined}
        className="sticky top-0 z-40 bg-[var(--bg)] border-b border-[var(--line)] transition-colors duration-500 ease-out"
      >
        <div className="w-full px-4 md:px-6 h-12 flex items-center justify-between gap-0">
          {/* Left group: brand name left-most + minimal "=" trigger + clipped scrolling ticker */}
          <div className="flex items-center min-w-0 h-full">
            <Link
              href="/"
              onClick={requestCloseMenu}
              className="inline-flex items-center h-full pr-5 md:pr-7 text-[15px] md:text-[16px] font-medium tracking-[-0.02em] text-[var(--ink)] whitespace-nowrap shrink-0 hover:text-[var(--signal)] transition-colors"
            >
              <ScrambleLabel text={site.name} />
            </Link>

            <button
              ref={triggerRef}
              type="button"
              onClick={menuOpen ? requestCloseMenu : openMenu}
              aria-expanded={menuOpen}
              aria-controls="site-nav-drawer"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex flex-col items-center justify-center gap-[5px] w-11 h-full shrink-0 text-[var(--ink)] hover:text-[var(--signal)] transition-colors cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="block w-5 h-[1.5px] bg-current"
              />
              <span
                aria-hidden="true"
                className="block w-5 h-[1.5px] bg-current"
              />
            </button>

            <div
              ref={viewportRef}
              aria-label="Page sections"
              className="hidden md:flex items-center h-full border-l border-r border-[var(--line)] overflow-hidden w-[250px] lg:w-[310px] xl:w-[350px] ml-2 px-4 shrink-0 relative"
            >
              <nav
                aria-label="Primary sections"
                className="w-full overflow-hidden h-full flex items-center"
              >
                <div
                  ref={trackRef}
                  className="relative flex items-center gap-6 will-change-transform pr-[220px]"
                  style={{
                    transform: `translate3d(-${isHome ? trackOffset : 0}px, 0, 0)`,
                    transition: reducedMotion
                      ? "none"
                      : "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  {sections.map((link, idx) => {
                    const isActive = isHome && idx === activeIndex;
                    return (
                      <a
                        key={link.href}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        href={resolveHref(link.href)}
                        aria-current={isActive ? "true" : undefined}
                        className={`inline-flex items-center h-12 text-[14px] whitespace-nowrap shrink-0 transition-colors ${
                          isActive
                            ? "text-[var(--ink)] font-medium"
                            : "text-[var(--muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <ScrambleLabel text={link.label} durationMs={720} />
                      </a>
                    );
                  })}
                </div>
              </nav>
            </div>
          </div>

          {/* Right group: [ documentation ] + theme + install / github */}
          <div className="flex items-center gap-4 md:gap-7 h-full shrink-0">
            <Link
              href={site.nav.docsHref}
              onClick={requestCloseMenu}
              className={`hidden sm:inline-flex items-center h-full text-[14px] whitespace-nowrap transition-colors ${
                pathname === "/docs"
                  ? "text-[var(--signal)] font-medium"
                  : "text-[var(--ink)] hover:text-[var(--signal)]"
              }`}
            >
              <ScrambleLabel
                text={`[ ${site.nav.docsLabel} ]`}
                durationMs={820}
              />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="mono hidden lg:inline-flex items-center h-full text-[12px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ScrambleLabel
                text={mounted ? (theme === "dark" ? "light" : "dark") : "theme"}
                durationMs={620}
              />
            </button>

            <div className="hidden md:flex items-center gap-1.5 text-[14px] text-[var(--ink)] whitespace-nowrap h-full">
              <a
                href={resolveHref(site.nav.primaryHref)}
                className="inline-flex items-center h-full hover:text-[var(--signal)] transition-colors"
              >
                <ScrambleLabel text={site.nav.primaryLabel} durationMs={680} />
              </a>
              <span className="text-[var(--muted)] select-none" aria-hidden="true">
                /
              </span>
              <a
                href={site.nav.secondaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center h-full hover:text-[var(--signal)] transition-colors"
              >
                <ScrambleLabel text={site.nav.secondaryLabel} durationMs={680} />
              </a>
            </div>
          </div>
        </div>

        {isHome && (
          <div
            aria-hidden="true"
            className="h-[1px] bg-[var(--signal)] origin-left pointer-events-none"
            style={{
              transform: `scaleX(${scrollProgress})`,
              transition: reducedMotion
                ? "none"
                : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
              marginBottom: "-1px",
            }}
          />
        )}
      </header>

      {menuMounted && (
        <FullscreenMenu
          open={menuOpen}
          onRequestClose={requestCloseMenu}
          onExited={handleMenuExited}
          sections={sections}
          activeIndex={activeIndex}
          isHome={isHome}
          pathname={pathname}
          resolveHref={resolveHref}
          theme={theme}
          mounted={mounted}
          onToggleTheme={toggleTheme}
          reducedMotion={reducedMotion}
        />
      )}
    </>
  );
}
