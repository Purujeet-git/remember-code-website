import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { MotionConfig } from "@/components/MotionConfig";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "remember-code vs Raw File Search vs Cloud Vector DBs",
  description:
    "Compare local sqlite-vec procedural memory against repeated raw file reads and hosted cloud vector databases on latency, privacy, and API cost.",
  alternates: {
    canonical: "/compare",
  },
};

const ROWS = [
  {
    dimension: "Where vectors live",
    remember: "One local SQLite file (sqlite-vec) on your machine",
    rawFiles: "No memory — re-reads workspace every session",
    cloudDb: "External hosted vector database",
  },
  {
    dimension: "Embedding generation",
    remember: "Local 384-d ONNX (fastembed all-MiniLM-L6-v2), 0 API calls",
    rawFiles: "None",
    cloudDb: "External embedding API calls billed per token",
  },
  {
    dimension: "Recall latency",
    remember: "~7.0 ms average local lookup",
    rawFiles: "Multiple LLM round-trips + file reads",
    cloudDb: "Network round-trip + API overhead",
  },
  {
    dimension: "Prompt tokens (4-task bench)",
    remember: "873 prompt tk (97.1% fewer vs targeted reads)",
    rawFiles: "29,764 prompt tk (targeted) / 130,264 tk (full repo)",
    cloudDb: "Depends on chunk size retrieved",
  },
  {
    dimension: "Total billed tokens",
    remember: "1,702 tk (94.5% saved on gemini-3.5-flash-lite)",
    rawFiles: "30,783 tk",
    cloudDb: "LLM tokens + embedding + storage fees",
  },
  {
    dimension: "API key required for MCP",
    remember: "No external LLM API key needed",
    rawFiles: "Agent LLM key only",
    cloudDb: "Vector DB key + embedding key",
  },
  {
    dimension: "Team sharing",
    remember: "Portable versioned .json packs committed to Git",
    rawFiles: "Manual markdown rules only",
    cloudDb: "Shared cloud tenant / seats",
  },
  {
    dimension: "Best for",
    remember: "Recurring conventions, bug fixes, MCP & CLI workflows",
    rawFiles: "First-time exploratory debugging on unfamiliar files",
    cloudDb: "Multi-TB org-wide search across non-local teams",
  },
];

export default function ComparePage() {
  return (
    <>
      <MotionConfig />
      <Nav />
      <main id="main" className="flex-1 px-4 md:px-6 py-10 md:py-16">
        <div className="max-w-[1120px] mx-auto flex flex-col gap-12">
          <header className="pb-10 border-b border-[var(--line)] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <span className="mono text-[12px] text-[var(--signal)]">
                [ comparison ]
              </span>
              <Link
                href="/docs"
                className="mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4"
              >
                read documentation →
              </Link>
            </div>
            <h1
              className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.04]"
              style={{ fontSize: "clamp(34px, 5vw, 68px)" }}
            >
              remember-code vs raw file reads vs cloud vector dbs.
            </h1>
            <p className="text-[17px] text-[var(--muted)] max-w-[64ch]">
              An honest architectural breakdown of local procedural memory versus
              cold repository reads and hosted vector infrastructure.
            </p>
          </header>

          <section aria-labelledby="matrix-heading">
            <h2 id="matrix-heading" className="heading-section text-[var(--ink)] mb-6">
              architectural comparison
            </h2>
            <div className="border-t border-[var(--line)] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[var(--line)] mono text-[12px] text-[var(--muted)]">
                    <th className="py-3 pr-4 font-medium">dimension</th>
                    <th className="py-3 pr-4 font-medium text-[var(--signal)]">
                      remember-code
                    </th>
                    <th className="py-3 pr-4 font-medium">raw file search</th>
                    <th className="py-3 font-medium">cloud vector db</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row) => (
                    <tr
                      key={row.dimension}
                      className="border-b border-[var(--line)] align-top text-[14px]"
                    >
                      <td className="py-4 pr-4 font-medium text-[var(--ink)]">
                        {row.dimension}
                      </td>
                      <td className="py-4 pr-4 text-[var(--ink)]">
                        {row.remember}
                      </td>
                      <td className="py-4 pr-4 text-[var(--muted)]">
                        {row.rawFiles}
                      </td>
                      <td className="py-4 text-[var(--muted)]">
                        {row.cloudDb}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section
            aria-labelledby="when-not-heading"
            className="border border-[var(--line)] bg-[var(--surface)] rounded-[2px] p-6 flex flex-col gap-3"
          >
            <h2 id="when-not-heading" className="heading-sub text-[var(--ink)]">
              when you still need raw file reads
            </h2>
            <p className="text-[15px] text-[var(--muted)] max-w-[70ch]">
              The 94.5% token savings benchmark measures <em>warm memory</em> on
              recurring engineering patterns. When debugging an unfamiliar module
              for the first time, reading the full source files directly remains
              essential — once solved, distill the pattern with{" "}
              <code className="mono text-[13px] text-[var(--ink)]">save</code> or{" "}
              <code className="mono text-[13px] text-[var(--ink)]">save_playbook</code>{" "}
              so future sessions start warm.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
