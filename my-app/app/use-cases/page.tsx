import type { Metadata } from "next";
import Link from "next/link";
import { DocsCodeBlock } from "@/components/DocsCodeBlock";
import { Footer } from "@/components/Footer";
import { MotionConfig } from "@/components/MotionConfig";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Use Cases & Developer Guides",
  description:
    "How developers use remember-code for Claude Code and Cursor memory, cutting LLM API token costs by 94.5%, and sharing team playbooks.",
  alternates: {
    canonical: "/use-cases",
  },
};

const USE_CASES = [
  {
    num: "01",
    id: "mcp-agent-memory",
    title: "Give Claude Code, Cursor & Antigravity Persistent Memory",
    query: "persistent local MCP memory for AI coding agents",
    summary:
      "AI coding assistants reset their working memory every session. Connecting remember-code over stdio MCP lets your agent recall proven patterns before grepping your repository — without needing an external LLM API key.",
    steps: [
      "Install globally with npm install -g remember-code (avoid ephemeral npx paths).",
      "Run remember-code connect to patch detected MCP configs and sync GEMINI.md / CLAUDE.md recall rules.",
      "Ask your agent to save a playbook after fixing a tricky bug; on the next task it calls recall_playbooks automatically.",
    ],
    command: "npm install -g remember-code\nremember-code connect",
  },
  {
    num: "02",
    id: "cut-api-token-costs",
    title: "Cut Billed LLM Input Tokens on Recurring Tasks",
    query: "reduce AI coding API cost and prompt token bloat",
    summary:
      "Opening 4–6 source files on every prompt burns 5,000–11,000 input tokens per task. Recalling a compact playbook (title, stack, summary, template skeleton, and gotchas) dropped live billed tokens from 30,783 to 1,702 across 4 Rust engineering tasks.",
    steps: [
      "Scope recall by stack or repository (--stack \"rust, axum\" or --repo \"owner/repo\") so unrelated code stays out of context.",
      "Keep template_code under ~40 lines and store concrete gotchas so the model avoids repeating old mistakes.",
      "Run remember-code scan first to preview the exact bounded manifests and directory tree before spending any tokens.",
    ],
    command: 'remember-code ask "Add rate limiting" --stack "typescript, express"',
  },
  {
    num: "03",
    id: "team-playbook-packs",
    title: "Share Engineering Conventions via Git-Tracked JSON Packs",
    query: "share AI coding rules and playbooks across a team",
    summary:
      "Instead of each teammate hitting the same framework quirks independently, export curated playbooks to a versioned JSON pack and commit it directly alongside your source code.",
    steps: [
      "Export curated playbooks with remember-code export team-playbooks.json (raw [Code] chunks are excluded automatically).",
      "Teammates run remember-code import team-playbooks.json to start with warm memory on day one.",
      "Use --overwrite to update existing playbook titles in place while preserving each developer's local usage_count.",
    ],
    command:
      'remember-code export team-playbooks.json --description "Backend conventions"\nremember-code import team-playbooks.json --overwrite',
  },
  {
    num: "04",
    id: "github-repo-indexing",
    title: "Distill or Index GitHub Repositories Locally",
    query: "index GitHub codebase locally into sqlite-vec without cloud DB",
    summary:
      "Turn reference repositories or your primary company codebase into searchable local memory—either by distilling 1–3 compact architectural playbooks or by embedding source chunks directly with local ONNX.",
    steps: [
      "Run remember-code github -r owner/repo to distill compact architectural summaries.",
      "Use --raw when strict line-by-line company conventions matter; files are chunked (~1,200 chars) and embedded locally via fastembed.",
      "Clean up anytime with remember-code forget-repo owner/repo or remember-code forget-all-code.",
    ],
    command:
      "remember-code github -r owner/repo\nremember-code github -r owner/repo --raw",
  },
];

export default function UseCasesPage() {
  return (
    <>
      <MotionConfig />
      <Nav />
      <main id="main" className="flex-1 px-4 md:px-6 py-10 md:py-16">
        <div className="max-w-[1040px] mx-auto flex flex-col gap-14">
          <header className="pb-10 border-b border-[var(--line)] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <span className="mono text-[12px] text-[var(--signal)]">
                [ use cases ]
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
              how developers use remember-code.
            </h1>
            <p className="text-[17px] text-[var(--muted)] max-w-[64ch]">
              Practical workflows for persistent MCP agent memory, cutting LLM
              prompt token spend, and sharing team conventions without a cloud
              vector database.
            </p>
          </header>

          <div className="flex flex-col gap-14">
            {USE_CASES.map((uc) => (
              <section
                key={uc.id}
                id={uc.id}
                className="pb-12 border-b border-[var(--line)] flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="mono text-[12px] text-[var(--signal)]">
                    {uc.num} · {uc.query}
                  </span>
                </div>
                <h2 className="heading-section text-[var(--ink)]">{uc.title}</h2>
                <p className="text-[16px] text-[var(--muted)] max-w-[68ch]">
                  {uc.summary}
                </p>
                <h3 className="mono text-[12px] text-[var(--ink)] mt-2">
                  workflow
                </h3>
                <ol className="list-decimal pl-5 flex flex-col gap-1.5 text-[15px] text-[var(--ink)]">
                  {uc.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <DocsCodeBlock lang="bash" code={uc.command} />
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
