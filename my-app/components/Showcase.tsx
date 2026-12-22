"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

type GroupFilter = "all" | "core" | "mcp" | "memory" | "github" | "sharing";

export function Showcase() {
  const [activeTabId, setActiveTabId] = useState<string>(
    site.showcase.captures[0].id
  );
  const [visibleLines, setVisibleLines] = useState<number>(99);
  const [playing, setPlaying] = useState(false);
  const [groupFilter, setGroupFilter] = useState<GroupFilter>("all");

  const capture =
    site.showcase.captures.find((c) => c.id === activeTabId) ??
    site.showcase.captures[0];

  useEffect(() => {
    if (!playing) return;

    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      setVisibleLines(count);
      if (count >= capture.lines.length) {
        window.clearInterval(timer);
        setPlaying(false);
      }
    }, 310);

    return () => window.clearInterval(timer);
  }, [playing, capture]);

  function handleReplay() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisibleLines(capture.lines.length);
      setPlaying(false);
      return;
    }
    setVisibleLines(0);
    setPlaying(true);
  }

  function selectTab(id: string) {
    setActiveTabId(id);
    setPlaying(false);
    setVisibleLines(99);
  }

  const filteredCommands =
    groupFilter === "all"
      ? site.showcase.cliCommands
      : site.showcase.cliCommands.filter((c) => c.group === groupFilter);

  const lineClass = (kind: string) => {
    switch (kind) {
      case "cmd":
        return "text-[var(--ink)] font-medium";
      case "accent":
        return "text-[var(--signal)] font-medium";
      case "ok":
      case "diff-add":
        return "text-[var(--signal)]";
      case "muted":
        return "text-[var(--muted)]";
      default:
        return "text-[var(--ink)] opacity-90";
    }
  };

  return (
    <section id="showcase" className="section-band">
      <div className="container-grid flex flex-col gap-16">
        {/* Intro */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-6 md:gap-x-8">
          <div className="md:col-span-4">
            <h2 className="heading-section text-[var(--ink)]">
              {site.showcase.heading}
            </h2>
          </div>
          <div className="md:col-span-8">
            <p className="text-[17px] text-[var(--muted)] max-w-[60ch]">
              {site.showcase.subtitle}
            </p>
          </div>
        </div>

        {/* Interactive animated terminal & MCP window capture */}
        <div className="border border-[var(--line)] rounded-[2px] bg-[var(--surface)] overflow-hidden">
          <div
            role="tablist"
            aria-label="CLI and MCP captures"
            className="flex flex-wrap items-center border-b border-[var(--line)] bg-[var(--bg)]"
          >
            {site.showcase.captures.map((cap) => {
              const active = cap.id === capture.id;
              return (
                <button
                  key={cap.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectTab(cap.id)}
                  className={`mono text-[13px] min-h-[44px] px-4 border-r border-[var(--line)] transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--surface)] text-[var(--signal)] font-medium"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {cap.tab}
                </button>
              );
            })}
            <div className="ml-auto px-3 py-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={handleReplay}
                className="mono text-[12px] min-h-[36px] px-3 border border-[var(--line)] rounded-[2px] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--signal)] hover:text-[var(--signal)] transition-colors cursor-pointer"
              >
                {playing ? "playing…" : "replay"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Terminal window frame */}
            <div className="lg:col-span-8 border-b lg:border-b-0 lg:border-r border-[var(--line)] flex flex-col">
              <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-[var(--line)] bg-[var(--bg)]">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className="inline-block w-2.5 h-2.5 rounded-full border border-[var(--line)]"
                  />
                  <span
                    aria-hidden="true"
                    className="inline-block w-2.5 h-2.5 rounded-full border border-[var(--line)]"
                  />
                  <span
                    aria-hidden="true"
                    className="inline-block w-2.5 h-2.5 rounded-full border border-[var(--line)]"
                  />
                  <span className="mono text-[12px] text-[var(--muted)] truncate ml-2">
                    {capture.windowTitle}
                  </span>
                </div>
                <span className="mono text-[11px] px-2 py-0.5 border border-[var(--line)] rounded-[2px] text-[var(--muted)] shrink-0">
                  {capture.badge}
                </span>
              </div>

              <div className="p-5 md:p-6 min-h-[260px] overflow-x-auto bg-[var(--surface)]">
                <div className="flex flex-col gap-2">
                  {capture.lines.map((line, i) => {
                    const shown = i < visibleLines;
                    return (
                      <div
                        key={`${capture.id}-${i}`}
                        className={`mono text-[13px] leading-[1.6] whitespace-pre ${lineClass(
                          line.kind
                        )} ${shown ? "terminal-line-animate" : "opacity-0"}`}
                      >
                        {line.text}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Capture explanation side panel */}
            <div className="lg:col-span-4 p-6 flex flex-col justify-between gap-6 bg-[var(--surface)]">
              <div className="flex flex-col gap-3">
                <span className="mono text-[12px] text-[var(--signal)]">
                  walkthrough · {capture.tab}
                </span>
                <p className="text-[15px] text-[var(--ink)]">
                  {capture.summary}
                </p>
              </div>
              <p className="mono text-[12px] text-[var(--muted)] pt-4 border-t border-[var(--line)]">
                {capture.caption}
              </p>
            </div>
          </div>
        </div>

        {/* All 14 CLI commands */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h3 className="heading-sub text-[var(--ink)]">
                cli command reference (14 commands)
              </h3>
              <p className="text-[14px] text-[var(--muted)] mt-1">
                parsed directly from src/cli.rs. filter by subsystem.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                ["all", "core", "mcp", "memory", "github", "sharing"] as GroupFilter[]
              ).map((group) => {
                const active = groupFilter === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setGroupFilter(group)}
                    className={`mono text-[12px] min-h-[36px] px-3 rounded-[2px] border transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--signal)] bg-[var(--signal)] text-[var(--on-signal)]"
                        : "border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[var(--line)]">
            {filteredCommands.map((cmd) => (
              <div
                key={cmd.name}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 py-4 border-b border-[var(--line)] items-start"
              >
                <div className="md:col-span-2 mono text-[14px] text-[var(--ink)] font-medium">
                  {cmd.name}
                </div>
                <div className="md:col-span-4 mono text-[12px] text-[var(--muted)] break-words">
                  {cmd.usage}
                </div>
                <div className="md:col-span-4 text-[14px] text-[var(--ink)]">
                  {cmd.description}
                </div>
                <div className="md:col-span-2 md:text-right mono text-[12px] text-[var(--signal)]">
                  {cmd.cost}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* All 7 MCP tools + supported clients */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6">
            <h3 className="heading-sub text-[var(--ink)] mb-2">
              mcp tools (7 tools over stdio)
            </h3>
            <p className="text-[14px] text-[var(--muted)] mb-5">
              exposed by remember-code mcp using JSON-RPC 2.0. no LLM API key required.
            </p>
            <div className="border-t border-[var(--line)]">
              {site.showcase.mcpTools.map((tool) => (
                <div
                  key={tool.name}
                  className="py-4 border-b border-[var(--line)] flex flex-col gap-1.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <code className="mono text-[14px] text-[var(--signal)] font-medium">
                      {tool.name}
                    </code>
                    <code className="mono text-[11px] text-[var(--muted)]">
                      ({tool.params})
                    </code>
                  </div>
                  <p className="text-[14px] text-[var(--muted)]">
                    {tool.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <h3 className="heading-sub text-[var(--ink)] mb-2">
              supported mcp clients (6 targets)
            </h3>
            <p className="text-[14px] text-[var(--muted)] mb-5">
              global and workspace --local config paths written atomically by remember-code connect.
            </p>
            <div className="border-t border-[var(--line)] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[440px]">
                <thead>
                  <tr className="border-b border-[var(--line)] mono text-[11px] text-[var(--muted)]">
                    <th className="py-3 pr-3 font-medium">client</th>
                    <th className="py-3 pr-3 font-medium">global config</th>
                    <th className="py-3 font-medium">rules sync</th>
                  </tr>
                </thead>
                <tbody>
                  {site.showcase.clients.map((client) => (
                    <tr
                      key={client.target}
                      className="border-b border-[var(--line)] align-top"
                    >
                      <td className="py-4 pr-3">
                        <div className="text-[14px] text-[var(--ink)] font-medium">
                          {client.name}
                        </div>
                        <div className="mono text-[11px] text-[var(--muted)]">
                          {client.target}
                        </div>
                      </td>
                      <td className="py-4 pr-3 mono text-[11px] text-[var(--muted)] break-all">
                        {client.globalConfig}
                        {client.localConfig !== "Global only" && (
                          <div className="text-[var(--ink)] mt-0.5">
                            --local: {client.localConfig}
                          </div>
                        )}
                      </td>
                      <td className="py-4 mono text-[11px] text-[var(--muted)] break-all">
                        {client.rulesFile}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Full-width Architecture & zero repo bloat card spanning across both columns */}
        <div className="w-full bg-[var(--surface)] border border-[var(--line)] rounded-[2px] p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 mb-5 border-b border-[var(--line)]">
            <span className="mono text-[13px] text-[var(--signal)] font-medium">
              architecture · rust 2024 edition
            </span>
            <span className="mono text-[12px] text-[var(--muted)]">
              global vector store · zero repo bloat
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
            {site.showcase.architectureTree.map((line) => (
              <code
                key={line}
                className="mono text-[12px] md:text-[13px] leading-[1.6] text-[var(--ink)] whitespace-pre-wrap break-words"
              >
                {line}
              </code>
            ))}
          </div>
          <p className="text-[14px] text-[var(--muted)] mt-6 pt-4 border-t border-[var(--line)]">
            {site.showcase.storageNote}
          </p>
        </div>
      </div>
    </section>
  );
}
