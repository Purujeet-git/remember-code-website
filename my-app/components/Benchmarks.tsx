"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { CopyButton } from "./CopyButton";

const PROMPT_SAVED_RATIO =
  site.benchmarks.liveTotals.promptAfter /
  site.benchmarks.liveTotals.promptBefore;
const COMPLETION_SAVED_RATIO =
  site.benchmarks.liveTotals.completionAfter /
  site.benchmarks.liveTotals.completionBefore;
const AVG_PROMPT_BEFORE = site.benchmarks.liveTotals.promptBefore / 4;
const AVG_COMPLETION_BEFORE = site.benchmarks.liveTotals.completionBefore / 4;

export function Benchmarks() {
  const [view, setView] = useState<"live" | "offline">("live");
  const [barsVisible, setBarsVisible] = useState(true);
  const [tasksPerDay, setTasksPerDay] = useState(30);
  const [inputPrice, setInputPrice] = useState(2.5);
  const [outputPrice, setOutputPrice] = useState(10);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setBarsVisible(true);
          observer.disconnect();
        } else {
          setBarsVisible(false);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const monthlyTasks = tasksPerDay * 30;
  const baselineMonthlyCost =
    ((monthlyTasks * AVG_PROMPT_BEFORE) / 1_000_000) * inputPrice +
    ((monthlyTasks * AVG_COMPLETION_BEFORE) / 1_000_000) * outputPrice;
  const rememberMonthlyCost =
    ((monthlyTasks * AVG_PROMPT_BEFORE * PROMPT_SAVED_RATIO) / 1_000_000) *
      inputPrice +
    ((monthlyTasks * AVG_COMPLETION_BEFORE * COMPLETION_SAVED_RATIO) /
      1_000_000) *
      outputPrice;
  const savedMonthlyCost = Math.max(0, baselineMonthlyCost - rememberMonthlyCost);
  const savedPct =
    baselineMonthlyCost > 0
      ? (savedMonthlyCost / baselineMonthlyCost) * 100
      : 0;

  return (
    <section id="benchmarks" className="section-band">
      <div className="container-grid flex flex-col gap-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-6 md:gap-x-8">
          <div className="md:col-span-4">
            <h2 className="heading-section text-[var(--ink)]">
              {site.benchmarks.heading}
            </h2>
          </div>
          <div className="md:col-span-8">
            <p className="text-[17px] text-[var(--muted)] max-w-[60ch]">
              {site.benchmarks.subtitle}
            </p>
          </div>
        </div>

        {/* 4 verified headline metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--line)] rounded-[2px] bg-[var(--surface)]">
          {site.benchmarks.summaryStats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`p-5 md:p-6 ${
                idx < 3 ? "border-b lg:border-b-0 lg:border-r border-[var(--line)]" : ""
              } ${idx % 2 === 0 ? "border-r lg:border-r border-[var(--line)]" : ""}`}
            >
              <div className="mono text-[28px] md:text-[32px] leading-none font-medium text-[var(--signal)] tabular-nums">
                {stat.value}
              </div>
              <div className="text-[14px] text-[var(--muted)] mt-2">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Verified benchmark tables with toggle & animated bars */}
        <div
          ref={chartRef}
          className="border border-[var(--line)] rounded-[2px] bg-[var(--surface)] overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--bg)]">
            <div className="flex">
              <button
                type="button"
                onClick={() => setView("live")}
                className={`mono text-[13px] min-h-[44px] px-4 border-r border-[var(--line)] cursor-pointer ${
                  view === "live"
                    ? "bg-[var(--surface)] text-[var(--signal)] font-medium"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                live API ({site.benchmarks.liveModel})
              </button>
              <button
                type="button"
                onClick={() => setView("offline")}
                className={`mono text-[13px] min-h-[44px] px-4 border-r border-[var(--line)] cursor-pointer ${
                  view === "offline"
                    ? "bg-[var(--surface)] text-[var(--signal)] font-medium"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                offline context & latency
              </button>
            </div>
            <span className="mono text-[11px] text-[var(--muted)] px-4 py-2">
              source: tests/api_savings_benchmark.rs
            </span>
          </div>

          {view === "live" ? (
            <div className="p-6 overflow-x-auto">
              <div className="min-w-[600px] flex flex-col gap-5">
                {site.benchmarks.liveRows.map((row) => {
                  const rememberPctWidth = Math.max(
                    (row.rememberPrompt / row.targetPrompt) * 100,
                    2.5
                  );
                  return (
                    <div
                      key={row.scenario}
                      className="grid grid-cols-12 gap-4 items-center pb-4 border-b border-[var(--line)] last:border-b-0 last:pb-0"
                    >
                      <div className="col-span-4">
                        <div className="text-[15px] text-[var(--ink)] font-medium">
                          {row.scenario}
                        </div>
                        <div className="mono text-[12px] text-[var(--muted)] tabular-nums">
                          {row.targetPrompt.toLocaleString()} →{" "}
                          <span className="text-[var(--signal)]">
                            {row.rememberPrompt.toLocaleString()} tk
                          </span>
                        </div>
                      </div>
                      <div className="col-span-6 flex flex-col gap-1.5">
                        <div className="h-2.5 w-full bg-[var(--bg)] border border-[var(--line)] rounded-[2px] overflow-hidden">
                          <div
                            className="h-full bg-[var(--muted)] bar-fill"
                            style={{
                              width: "100%",
                              transform: barsVisible ? "scaleX(1)" : "scaleX(0)",
                            }}
                          />
                        </div>
                        <div className="h-2.5 w-full bg-[var(--bg)] border border-[var(--line)] rounded-[2px] overflow-hidden">
                          <div
                            className="h-full bg-[var(--signal)] bar-fill"
                            style={{
                              width: `${rememberPctWidth}%`,
                              transform: barsVisible ? "scaleX(1)" : "scaleX(0)",
                            }}
                          />
                        </div>
                      </div>
                      <div className="col-span-2 text-right">
                        <div className="mono text-[14px] text-[var(--signal)] font-medium tabular-nums">
                          -{row.promptSavedPct.toFixed(1)}%
                        </div>
                        <div className="mono text-[11px] text-[var(--muted)] tabular-nums">
                          total -{row.totalSavedPct.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="pt-4 border-t border-[var(--line)] flex flex-wrap justify-between gap-3 mono text-[12px]">
                  <span className="text-[var(--muted)]">
                    prompt: 29,764 → 873 tk (-97.1%) · completion: 1,019 → 829 tk (-18.6%)
                  </span>
                  <span className="text-[var(--signal)] font-medium">
                    total billed: 30,783 → 1,702 tk (-94.5%)
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-[var(--line)] mono text-[11px] text-[var(--muted)]">
                    <th className="py-2 pr-4 font-medium">scenario</th>
                    <th className="py-2 pr-4 font-medium text-right">full repo</th>
                    <th className="py-2 pr-4 font-medium text-right">target files</th>
                    <th className="py-2 pr-4 font-medium text-right">remember-code</th>
                    <th className="py-2 pr-4 font-medium text-right">vs target</th>
                    <th className="py-2 pr-4 font-medium text-right">vs full repo</th>
                    <th className="py-2 font-medium text-right">recall</th>
                  </tr>
                </thead>
                <tbody>
                  {site.benchmarks.offlineRows.map((row) => (
                    <tr
                      key={row.scenario}
                      className="border-b border-[var(--line)] mono text-[13px] tabular-nums"
                    >
                      <td className="py-3 pr-4 font-sans text-[14px] text-[var(--ink)]">
                        {row.scenario}
                      </td>
                      <td className="py-3 pr-4 text-right text-[var(--muted)]">
                        {row.fullRepo.toLocaleString()} tk
                      </td>
                      <td className="py-3 pr-4 text-right text-[var(--muted)]">
                        {row.targetFiles.toLocaleString()} tk
                      </td>
                      <td className="py-3 pr-4 text-right text-[var(--signal)] font-medium">
                        {row.rememberCode.toLocaleString()} tk
                      </td>
                      <td className="py-3 pr-4 text-right text-[var(--ink)]">
                        -{row.vsTargetPct.toFixed(1)}%
                      </td>
                      <td className="py-3 pr-4 text-right text-[var(--ink)]">
                        -{row.vsFullRepoPct.toFixed(1)}%
                      </td>
                      <td className="py-3 text-right text-[var(--signal)]">
                        {row.latencyMs.toFixed(1)} ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="pt-4 mt-2 flex flex-wrap justify-between gap-3 mono text-[12px] text-[var(--muted)]">
                <span>agentic round-trips: 14 → 4 (-71.4%)</span>
                <span>external embedding calls: 0 · avg recall: 7.0 ms</span>
              </div>
            </div>
          )}
        </div>

        {/* Interactive API cost estimator using exact benchmark ratios */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[var(--line)] rounded-[2px] bg-[var(--surface)]">
          <div className="lg:col-span-7 p-6 border-b lg:border-b-0 lg:border-r border-[var(--line)] flex flex-col gap-5">
            <div>
              <h3 className="heading-sub text-[var(--ink)]">
                interactive api cost estimator
              </h3>
              <p className="text-[14px] text-[var(--muted)] mt-1">
                scales the exact measured 4-task token ratios (7,441 → 218 prompt tk and 255 → 207 completion tk per task) by your own rate per 1M tokens.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between">
                <label htmlFor="tasks-per-day" className="text-[14px] text-[var(--ink)]">
                  warm-memory tasks per day
                </label>
                <span className="mono text-[14px] text-[var(--signal)] tabular-nums">
                  {tasksPerDay}/day ({monthlyTasks.toLocaleString()}/mo)
                </span>
              </div>
              <input
                id="tasks-per-day"
                type="range"
                min={5}
                max={200}
                step={5}
                value={tasksPerDay}
                onChange={(e) => setTasksPerDay(Number(e.target.value))}
                className="w-full accent-[var(--signal)] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 text-[14px] text-[var(--ink)]">
                <span>input rate ($ / 1M tokens)</span>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={inputPrice}
                  onChange={(e) => setInputPrice(Math.max(0, Number(e.target.value)))}
                  className="mono min-h-[44px] px-3 bg-[var(--bg)] border border-[var(--line)] rounded-[2px] text-[var(--ink)]"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[14px] text-[var(--ink)]">
                <span>output rate ($ / 1M tokens)</span>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={outputPrice}
                  onChange={(e) => setOutputPrice(Math.max(0, Number(e.target.value)))}
                  className="mono min-h-[44px] px-3 bg-[var(--bg)] border border-[var(--line)] rounded-[2px] text-[var(--ink)]"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setInputPrice(0.1);
                  setOutputPrice(0.4);
                }}
                className="mono text-[12px] min-h-[36px] px-3 border border-[var(--line)] rounded-[2px] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                flash tier ($0.10 / $0.40)
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputPrice(2.5);
                  setOutputPrice(10);
                }}
                className="mono text-[12px] min-h-[36px] px-3 border border-[var(--line)] rounded-[2px] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                mid tier ($2.50 / $10.00)
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputPrice(3);
                  setOutputPrice(15);
                }}
                className="mono text-[12px] min-h-[36px] px-3 border border-[var(--line)] rounded-[2px] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                frontier tier ($3.00 / $15.00)
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-6 bg-[var(--bg)]">
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-3">
                <span className="text-[14px] text-[var(--muted)]">
                  estimated monthly baseline
                </span>
                <span className="mono text-[17px] text-[var(--ink)] tabular-nums">
                  ${baselineMonthlyCost.toFixed(2)}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-3">
                <span className="text-[14px] text-[var(--ink)]">
                  with remember-code
                </span>
                <span className="mono text-[17px] text-[var(--signal)] font-medium tabular-nums">
                  ${rememberMonthlyCost.toFixed(2)}
                </span>
              </div>
              <div>
                <div className="text-[13px] text-[var(--muted)] mb-1">
                  estimated monthly savings
                </div>
                <div className="mono text-[32px] leading-none font-medium text-[var(--signal)] tabular-nums">
                  ${savedMonthlyCost.toFixed(2)}
                </div>
                <div className="mono text-[12px] text-[var(--muted)] mt-2 tabular-nums">
                  -{savedPct.toFixed(1)}% estimated spend · ${(savedMonthlyCost * 12).toFixed(0)}/year
                </div>
              </div>
            </div>
            <p className="text-[12px] text-[var(--muted)] leading-[1.45]">
              Estimate only. Uses your entered rates applied to the verified 4-task benchmark average; actual bills vary by model, caching, and first-time exploratory reads.
            </p>
          </div>
        </div>

        {/* Methodology + reproducible test commands */}
        <div className="flex flex-col gap-4">
          <p className="text-[14px] text-[var(--muted)] max-w-[76ch]">
            {site.benchmarks.methodologyNote}
          </p>
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[2px] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-1 min-w-0 overflow-x-auto">
              {site.benchmarks.reproduceCommands.map((cmd) => (
                <code key={cmd} className="mono text-[12px] text-[var(--ink)] whitespace-pre">
                  $ {cmd}
                </code>
              ))}
            </div>
            <CopyButton
              value={site.benchmarks.reproduceCommands.join("\n")}
              label="copy tests"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
