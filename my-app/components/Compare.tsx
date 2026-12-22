"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useScramble } from "./ScrambleText";

gsap.registerPlugin(ScrollTrigger);

type CompareStage = {
  number: string;
  verb: string;
  before: string;
  after: string;
};

// Distilled to 4 crisp, high-signal stages covering everything remember-code actually does
const STAGES: CompareStage[] = [
  {
    number: "01",
    verb: "recall",
    before:
      "prompt cold. grep folders, open five source files, and pay thousands of input tokens to relearn your own codebase.",
    after:
      "recall a proven playbook with template code and gotchas in ~7 ms with zero embedding API calls.",
  },
  {
    number: "02",
    verb: "connect",
    before:
      "hand-edit MCP JSON configs per editor and risk broken $PATH or ephemeral _npx cache paths.",
    after:
      "run remember-code connect once to patch 6 MCP clients atomically and sync recall-first rules.",
  },
  {
    number: "03",
    verb: "operate",
    before:
      "burn 29,764 prompt tokens across 14 agentic round-trips on recurring engineering tasks.",
    after:
      "ship with 873 prompt tokens, 4 round-trips, and 94.5% fewer total billed API tokens.",
  },
  {
    number: "04",
    verb: "share",
    before:
      "solved fixes vanish when the chat tab closes while teammates repeat the same mistakes.",
    after:
      "distill fixes into local sqlite-vec and export portable .json packs with idempotent --overwrite import.",
  },
];

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function GlitchCompareRow({
  stage,
  reducedMotion,
}: {
  stage: CompareStage;
  reducedMotion: boolean;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [transformed, setTransformed] = useState(false);

  const activeText = transformed ? stage.after : stage.before;
  const { display: scrambledText, trigger: scrambleSentence } = useScramble(
    activeText,
    960
  );
  const { display: scrambledVerb, trigger: scrambleVerb } = useScramble(
    stage.verb,
    720
  );

  useEffect(() => {
    const el = rowRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 48%",
        end: "bottom 20%",
        onEnter: () => {
          setTransformed(true);
          scrambleSentence(stage.after);
          scrambleVerb(stage.verb);
        },
        onLeaveBack: () => {
          setTransformed(false);
          scrambleSentence(stage.before);
        },
      });
    }, rowRef);

    return () => ctx.revert();
  }, [reducedMotion, scrambleSentence, scrambleVerb, stage.after, stage.before, stage.verb]);

  return (
    <div
      ref={rowRef}
      className="relative w-full grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-6 py-[clamp(44px,7vw,96px)] items-start"
    >
      {/* Left edge vertical indicator bar (grows solid when glitched into 'after') + underlined number + verb */}
      <div className="md:col-span-4 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className={`hidden md:block w-[10px] -ml-6 transition-all duration-700 ease-out ${
              transformed || reducedMotion
                ? "h-[160px] bg-[var(--ink)]"
                : "h-0 bg-[var(--line)]"
            }`}
          />
          <span className="mono text-[13px] md:text-[14px] text-[var(--ink)] underline underline-offset-4">
            {stage.number}
          </span>
        </div>

        <span
          className="text-[14px] md:text-[15px] text-[var(--ink)] md:pr-2 select-none"
          aria-label={stage.verb}
        >
          <span aria-hidden="true">{scrambledVerb}</span>
        </span>
      </div>

      {/* Right side: crisp top + left L-bracket hairline framing the glitch-swapping sentence */}
      <div className="md:col-span-8 border-t border-l border-[var(--line)] pt-5 pl-5 md:pt-7 md:pl-8 flex flex-col gap-5">
        {reducedMotion ? (
          <>
            <p className="mono text-[12px] text-[var(--muted)]">
              before: {stage.before}
            </p>
            <p
              className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.08]"
              style={{ fontSize: "clamp(26px, 3.8vw, 56px)" }}
            >
              {stage.after}
            </p>
          </>
        ) : (
          <>
            <p
              className={`font-normal tracking-[-0.03em] leading-[1.08] min-h-[3.25em] transition-colors duration-500 ease-out ${
                transformed ? "text-[var(--ink)]" : "text-[var(--muted)]"
              }`}
              style={{ fontSize: "clamp(26px, 3.8vw, 56px)" }}
              aria-label={activeText}
            >
              <span aria-hidden="true">{scrambledText}</span>
            </p>
            <div className="flex items-center justify-between gap-4 mono text-[12px]">
              <span
                className={
                  transformed ? "text-[var(--signal)] font-medium" : "text-[var(--muted)]"
                }
              >
                {transformed ? "with remember-code" : "without remember-code"}
              </span>
              <span className="text-[var(--muted)]">
                {transformed ? "after · recalled locally" : "scroll to switch ↓"}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function Compare() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  return (
    <section
      id="compare"
      aria-labelledby="compare-heading"
      className="px-4 md:px-6 border-t border-[var(--line)]"
    >
      <h2 id="compare-heading" className="sr-only">
        before and after remember-code
      </h2>

      <div className="w-full flex flex-col">
        {STAGES.map((stage) => (
          <GlitchCompareRow
            key={stage.number}
            stage={stage}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>

      {/* Closing statement matching video frame_08 */}
      <div className="py-[clamp(44px,7vw,88px)] border-t border-[var(--line)] flow-root w-full">
        <div className="md:float-left md:w-[38%] md:pr-6 md:h-[clamp(28px,4.3vw,66px)] md:flex md:items-end mb-4 md:mb-0 text-[14px] md:text-[15px] leading-[1.2] text-[var(--ink)] select-none">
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
          <span className="md:pl-2.5 md:pb-[0.06em]">
            with
            <br />
            remember-code
          </span>
        </div>

        <p
          className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.09] w-full"
          style={{ fontSize: "clamp(26px, 4.1vw, 62px)" }}
        >
          you build from proven memory, not repeated file searches. your agent
          already knows what worked and carries it forward.
        </p>
      </div>
    </section>
  );
}
