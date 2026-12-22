"use client";

import { useSyncExternalStore } from "react";
import { CopyButton } from "./CopyButton";
import { ShiftTransition } from "./ShiftTransition";

type FlowStep = {
  numeral: string;
  label: string;
  meta: string;
  command: string;
  description: string;
};

// Reverse order (6 → 5 → 4 → 3 → 2 → 1) with progressive sticky inset borders
// matching the nested cobalt-blue frames from the reference video.
const STEPS: FlowStep[] = [
  {
    numeral: "⑥",
    label: "share",
    meta: "pack v1 .json",
    command: "remember-code export team-playbooks.json",
    description:
      "shares curated playbooks through Git with idempotent --overwrite import while preserving local usage_count.",
  },
  {
    numeral: "⑤",
    label: "save",
    meta: "sqlite-vec",
    command: "remember-code save",
    description:
      "distills solved fixes and gotchas into compact playbooks so your next session starts warm.",
  },
  {
    numeral: "④",
    label: "recall",
    meta: "~7 ms · 0 api",
    command: 'remember-code ask "add rate limiting" --stack "ts"',
    description:
      "queries local sqlite-vec memory before reading source files, cutting live billed LLM tokens by 94.5%.",
  },
  {
    numeral: "③",
    label: "scan",
    meta: "0 tokens",
    command: "remember-code scan",
    description:
      "previews detected stack, safe manifests, and bounded directory tree while skipping .env, secrets, target/, and .git/.",
  },
  {
    numeral: "②",
    label: "connect",
    meta: "6 mcp clients",
    command: "remember-code connect",
    description:
      "registers the MCP server across Antigravity, Claude Code, Copilot, Cursor, Claude Desktop, and Windsurf, and syncs rules.",
  },
  {
    numeral: "①",
    label: "install",
    meta: "npm / cargo",
    command: "npm install -g remember-code",
    description:
      "installs your platform's native Rust binary with zero build tools and no postinstall scripts.",
  },
];

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function CommandFlow() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  return (
    <>
      <section
        id="commands"
        aria-label="How to use remember-code commands"
        className="shift-band relative -mt-px px-4 md:px-6 pt-6 pb-[clamp(160px,26svh,260px)]"
      >
        {/* Shared sticky containing block: each card sticks cleanly one below the other */}
        <div className="relative w-full">
          {STEPS.map((step, i) => {
            const insetPx = i * 14;
            const stickyTopPx = 64 + i * 24;

            return (
              <div
                key={step.command}
                className={`${
                  reducedMotion ? "relative" : "relative md:sticky"
                } mx-auto border border-[var(--line)] bg-[var(--bg)] p-6 md:p-8 flex flex-col justify-between min-h-[220px] md:min-h-[260px] ${
                  i < STEPS.length - 1 ? "mb-4 md:mb-[18svh]" : ""
                }`}
                style={{
                  top: reducedMotion ? undefined : `${stickyTopPx}px`,
                  zIndex: i + 1,
                  width: `calc(100% - ${insetPx * 2}px)`,
                  maxWidth: "100%",
                }}
              >
                {/* Top corner micro-labels matching reference video */}
                <div className="flex items-center justify-between gap-4 text-[13px] md:text-[14px] text-[var(--ink)]">
                  <span>{step.label}</span>
                  <span className="mono text-[12px] md:text-[13px] text-[var(--muted)]">
                    {step.meta}
                  </span>
                </div>

                {/* Centered circled numeral + command + crisp explanation */}
                <div className="flex flex-col items-center text-center gap-3 md:gap-4 my-6 md:my-8">
                  <div
                    className="text-[var(--ink)] font-normal tracking-[-0.025em] leading-[1.12]"
                    style={{ fontSize: "clamp(20px, 3vw, 44px)" }}
                  >
                    <span className="mr-2.5 md:mr-3">{step.numeral}</span>
                    <code className="mono text-[0.78em] tracking-[-0.02em] break-all md:break-normal">
                      {step.command}
                    </code>
                  </div>
                  <p className="text-[15px] md:text-[18px] leading-[1.4] text-[var(--muted)] max-w-[56ch]">
                    {step.description}
                  </p>
                </div>

                {/* Bottom step metadata + one-click copy */}
                <div className="flex items-center justify-between gap-4">
                  <span className="mono text-[12px] text-[var(--muted)]">
                    step {step.numeral}
                  </span>
                  <CopyButton
                    value={step.command}
                    label="copy command"
                    className="border-[var(--line)] text-[var(--ink)] hover:border-[var(--ink)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Exact same 4×4 staggered louver transition exiting cobalt blue back to page --bg */}
      <ShiftTransition direction="out" />
    </>
  );
}
