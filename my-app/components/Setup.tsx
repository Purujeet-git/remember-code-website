"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { CopyButton } from "./CopyButton";

gsap.registerPlugin(ScrollTrigger);

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function Setup() {
  const trackRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [selectedId, setSelectedId] = useState<string>(
    site.setup.installOptions[0].id
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  const current =
    site.setup.installOptions.find((opt) => opt.id === selectedId) ??
    site.setup.installOptions[0];

  const copyPayload = current.commands
    .filter((line) => !line.startsWith("#"))
    .join("\n");

  const steps = site.setup.steps;

  // One fixed/sticky clipped box cycling 01 -> 02 -> 03 bottom-to-top strictly as you scroll the paragraph
  useEffect(() => {
    const track = trackRef.current;
    if (!track || reducedMotion) return;

    const slots = slotRefs.current.filter(Boolean) as HTMLDivElement[];
    if (slots.length < 3) return;

    const ctx = gsap.context(() => {
      // Initial positions: only 01 visible inside the clipped box; 02 & 03 wait below bottom border
      gsap.set(slots[0], { yPercent: 0 });
      gsap.set(slots[1], { yPercent: 115 });
      gsap.set(slots[2], { yPercent: 115 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top 20%",
          end: "bottom 75%",
          scrub: 1.3,
        },
      });

      // Hold 01, then transition 01 out top / 02 in from bottom
      tl.to({}, { duration: 0.7 })
        .to(slots[0], { yPercent: -115, duration: 0.9, ease: "power2.inOut" })
        .to(
          slots[1],
          { yPercent: 0, duration: 0.9, ease: "power2.inOut" },
          "<"
        )
        // Hold 02, then transition 02 out top / 03 in from bottom
        .to({}, { duration: 0.7 })
        .to(slots[1], { yPercent: -115, duration: 0.9, ease: "power2.inOut" })
        .to(
          slots[2],
          { yPercent: 0, duration: 0.9, ease: "power2.inOut" },
          "<"
        )
        // Hold 03 until end of paragraph
        .to({}, { duration: 0.7 });
    }, trackRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="setup"
      aria-labelledby="setup-heading"
      className="px-4 md:px-6 py-[clamp(48px,6.5vw,88px)] border-t border-[var(--line)]"
    >
      <h2 id="setup-heading" className="sr-only">
        {site.setup.heading}
      </h2>

      {/* Shared track: left SINGLE sticky clipped box + right long-flowing narrative */}
      <div
        ref={trackRef}
        className="w-full grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-10 items-start"
      >
        {/* Left: ONE ruled box pinned (sticky) until the end of the paragraph on the right */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          {reducedMotion ? (
            <div className="border-t border-[var(--line)]">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="grid grid-cols-12 gap-4 items-center py-5 border-b border-[var(--line)]"
                >
                  <div
                    className="col-span-6 font-light tracking-[-0.04em] leading-[0.86] text-[var(--ink)]"
                    style={{ fontSize: "clamp(60px, 8vw, 120px)" }}
                  >
                    {step.number}
                  </div>
                  <div className="col-span-6 flex flex-col gap-1">
                    <h3 className="text-[14px] md:text-[15px] font-medium text-[var(--ink)]">
                      {step.title}
                    </h3>
                    <p className="text-[12px] md:text-[13px] text-[var(--muted)] leading-[1.4]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="relative h-[clamp(180px,26svh,240px)] border-t border-b border-[var(--line)] overflow-hidden">
              {steps.map((step, i) => (
                <div
                  key={step.number}
                  ref={(el) => {
                    slotRefs.current[i] = el;
                  }}
                  style={{
                    transform: i === 0 ? "translateY(0%)" : "translateY(115%)",
                  }}
                  className="absolute inset-0 grid grid-cols-12 gap-4 items-center will-change-transform"
                >
                  {/* Oversized numeral on LEFT */}
                  <div
                    aria-hidden="true"
                    className="col-span-6 font-light tracking-[-0.04em] leading-[0.86] text-[var(--ink)] select-none"
                    style={{ fontSize: "clamp(72px, 10vw, 148px)" }}
                  >
                    {step.number}
                  </div>

                  {/* Title & copy on RIGHT, gliding bottom-to-top together inside the same single box */}
                  <div className="col-span-6 flex flex-col gap-1.5 pr-1">
                    <h3 className="text-[15px] md:text-[16px] font-medium text-[var(--ink)] leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[13px] md:text-[14px] text-[var(--muted)] leading-[1.45]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Monumental narrative giving clean scroll runway for 01 -> 02 -> 03 */}
        <div className="lg:col-span-7 flex flex-col gap-[clamp(48px,10vw,128px)] lg:pl-4 lg:pb-16">
          <p
            className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.09] md:indent-[22%]"
            style={{ fontSize: "clamp(26px, 3.6vw, 54px)" }}
          >
            remember-code connects to your editor and codebase, then takes over
            the layer between solving a problem once and starting over from
            scratch.
          </p>
          <p
            className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.09]"
            style={{ fontSize: "clamp(26px, 3.6vw, 54px)" }}
          >
            one command registers the MCP server across Antigravity, Claude
            Code, Copilot, Cursor, Claude Desktop, and Windsurf — with zero
            external API key needed.
          </p>
          <p
            className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.09]"
            style={{ fontSize: "clamp(26px, 3.6vw, 54px)" }}
          >
            what used to disappear when a chat closed now stays locally in
            sqlite-vec — ready in ~7 ms on every next prompt, and shareable with
            your team as a versioned .json pack.
          </p>
        </div>
      </div>

      {/* Compact install tabs underneath */}
      <div className="mt-10 md:mt-14 border border-[var(--line)] rounded-[2px] bg-[var(--surface)] overflow-hidden">
        <div
          role="tablist"
          aria-label="Install methods"
          className="flex flex-wrap border-b border-[var(--line)] bg-[var(--bg)]"
        >
          {site.setup.installOptions.map((opt) => {
            const active = opt.id === current.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(opt.id)}
                className={`mono text-[13px] min-h-[44px] px-4 border-r border-[var(--line)] transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--surface)] text-[var(--signal)] font-medium"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5 min-w-0 flex-1 overflow-x-auto">
              {current.commands.map((cmd) => (
                <code
                  key={cmd}
                  className={`mono text-[14px] whitespace-pre ${
                    cmd.startsWith("#")
                      ? "text-[var(--muted)]"
                      : "text-[var(--ink)]"
                  }`}
                >
                  {cmd.startsWith("#") ? cmd : `$ ${cmd}`}
                </code>
              ))}
            </div>
            <CopyButton value={copyPayload} label="copy commands" />
          </div>
          <p className="text-[14px] text-[var(--muted)] border-t border-[var(--line)] pt-4">
            {current.note}
          </p>
        </div>
      </div>

      <p className="mono text-[12px] text-[var(--muted)] mt-4 max-w-[82ch]">
        {site.setup.apiKeyNote}
      </p>
    </section>
  );
}
