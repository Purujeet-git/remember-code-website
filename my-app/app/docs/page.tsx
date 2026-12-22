import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ScrambleText } from "@/components/ScrambleText";
import { site } from "@/content/site";

export const metadata = {
  title: "documentation — remember-code",
  description:
    "CLI commands, MCP server tools, supported clients, and benchmark reproduction docs for remember-code.",
};

export default function DocsPage() {
  return (
    <>
      <Nav />
      <main id="main" className="flex-1">
        <section className="py-[clamp(64px,10vw,120px)]">
          <div className="container-grid flex flex-col gap-10">
            <div className="flex flex-col gap-4 max-w-[64ch]">
              <span className="mono text-[12px] text-[var(--signal)]">
                [ documentation ]
              </span>
              <h1 className="heading-display text-[var(--ink)]">
                remember-code docs.
              </h1>
              <p className="text-[17px] text-[var(--muted)]">
                Full interactive documentation will be built here next. In the
                meantime, every CLI command, MCP tool, client path, and
                reproducible benchmark is available on GitHub or back on the
                overview page.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={site.repoUrl + "#readme"}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <ScrambleText text="open github readme" durationMs={680} />
              </a>
              <Link href="/" className="btn-secondary">
                <ScrambleText text="back to overview" durationMs={680} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[var(--line)] pt-8 gap-6">
              <div className="flex flex-col gap-2">
                <span className="mono text-[12px] text-[var(--signal)]">
                  01 · cli
                </span>
                <div className="heading-sub text-[var(--ink)]">14 commands</div>
                <p className="text-[14px] text-[var(--muted)]">
                  ask, scan, save, list, forget, forget-repo, forget-all-code,
                  github, config, mcp, connect, disconnect, export, import.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <span className="mono text-[12px] text-[var(--signal)]">
                  02 · mcp
                </span>
                <div className="heading-sub text-[var(--ink)]">
                  7 tools · 6 clients
                </div>
                <p className="text-[14px] text-[var(--muted)]">
                  JSON-RPC 2.0 stdio server with atomic auto-connect and rule
                  syncing for Antigravity, Claude Code, Copilot, Cursor, Claude
                  Desktop, and Windsurf.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <span className="mono text-[12px] text-[var(--signal)]">
                  03 · benchmarks
                </span>
                <div className="heading-sub text-[var(--ink)]">
                  94.5% billed saved
                </div>
                <p className="text-[14px] text-[var(--muted)]">
                  Verified offline and live-API token savings via{" "}
                  <code className="mono text-[12px]">
                    tests/api_savings_benchmark.rs
                  </code>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
