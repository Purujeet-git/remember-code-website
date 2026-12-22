"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DocsCodeBlock } from "./DocsCodeBlock";
import { ScrambleText } from "./ScrambleText";

type IndexItem = {
  id: string;
  num: string;
  title: string;
};

const INDEX_GROUPS: { group: string; items: IndexItem[] }[] = [
  {
    group: "learn",
    items: [
      { id: "introduction", num: "01", title: "introduction" },
      { id: "why-use-it", num: "02", title: "why use it" },
      { id: "installation", num: "03", title: "installation" },
      { id: "quick-start", num: "04", title: "quick start" },
      { id: "how-it-works", num: "05", title: "how it works" },
      { id: "guides", num: "06", title: "guides" },
    ],
  },
  {
    group: "reference",
    items: [
      { id: "cli-commands", num: "07", title: "cli commands" },
      { id: "mcp-tools", num: "08", title: "mcp tools" },
      { id: "client-integration", num: "09", title: "client integration" },
      { id: "configuration", num: "10", title: "configuration & data" },
      { id: "pack-format", num: "11", title: "playbook pack format" },
    ],
  },
  {
    group: "help",
    items: [
      { id: "troubleshooting", num: "12", title: "troubleshooting" },
      { id: "security", num: "13", title: "security & privacy" },
      { id: "contributing", num: "14", title: "contributing & testing" },
    ],
  },
];

const ALL_IDS = INDEX_GROUPS.flatMap((g) => g.items.map((i) => i.id));

function Callout({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="my-4 border-l-2 border-[var(--signal)] bg-[var(--surface)] px-4 py-3 text-[14px] text-[var(--ink)]">
      <span className="mono text-[11px] text-[var(--signal)] uppercase tracking-wide mr-2">
        {label}:
      </span>
      {children}
    </div>
  );
}

function DocsTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: (string | React.ReactNode)[][];
}) {
  return (
    <div className="my-5 border-t border-[var(--line)] overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[460px]">
        <thead>
          <tr className="border-b border-[var(--line)] mono text-[11px] text-[var(--muted)]">
            {headers.map((h) => (
              <th key={h} className="py-2.5 pr-4 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, rIdx) => (
            <tr
              key={rIdx}
              className="border-b border-[var(--line)] align-top text-[14px]"
            >
              {cells.map((cell, cIdx) => (
                <td key={cIdx} className="py-3 pr-4 text-[var(--ink)]">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DocsShell() {
  const [activeId, setActiveId] = useState<string>("introduction");
  const [mobileIndexOpen, setMobileIndexOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 }
    );

    for (const id of ALL_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const currentItem =
    INDEX_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeId) ??
    INDEX_GROUPS[0].items[0];

  return (
    <div className="w-full px-4 md:px-6 pt-6 pb-[clamp(64px,10vw,128px)]">
      {/* Page Header */}
      <header className="pb-10 md:pb-14 border-b border-[var(--line)]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <span className="mono text-[12px] text-[var(--signal)]">
            [ documentation ]
          </span>
          <Link
            href="/"
            className="mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4"
          >
            <ScrambleText text="← back to overview" durationMs={520} />
          </Link>
        </div>
        <h1
          className="text-[var(--ink)] font-normal tracking-[-0.03em] leading-[1.03]"
          style={{ fontSize: "clamp(34px, 5.2vw, 72px)" }}
        >
          remember-code documentation.
        </h1>
        <p className="mono text-[12px] md:text-[13px] text-[var(--muted)] mt-4">
          based on the source of Purujeet-git/Remember-Code, version 0.2.2 · december 2026
        </p>
      </header>

      {/* Mobile collapsible section index */}
      <div className="lg:hidden sticky top-12 z-30 bg-[var(--bg)] border-b border-[var(--line)] -mx-4 px-4 py-2">
        <button
          type="button"
          onClick={() => setMobileIndexOpen((v) => !v)}
          aria-expanded={mobileIndexOpen}
          className="w-full flex items-center justify-between min-h-[40px] mono text-[12px] text-[var(--ink)] cursor-pointer"
        >
          <span>
            index · {currentItem.num} {currentItem.title}
          </span>
          <span className="text-[var(--signal)]">
            {mobileIndexOpen ? "close" : "open"}
          </span>
        </button>

        {mobileIndexOpen && (
          <nav
            aria-label="Mobile documentation index"
            className="pt-2 pb-4 border-t border-[var(--line)] max-h-[60svh] overflow-y-auto flex flex-col gap-4"
          >
            {INDEX_GROUPS.map((grp) => (
              <div key={grp.group} className="flex flex-col">
                <span className="mono text-[11px] text-[var(--muted)] mb-1">
                  {grp.group}
                </span>
                {grp.items.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileIndexOpen(false)}
                    className={`flex items-center gap-3 py-1.5 text-[14px] ${
                      activeId === item.id
                        ? "text-[var(--signal)] font-medium"
                        : "text-[var(--ink)]"
                    }`}
                  >
                    <span className="mono text-[11px] text-[var(--muted)]">
                      {item.num}
                    </span>
                    <span>{item.title}</span>
                  </a>
                ))}
              </div>
            ))}
          </nav>
        )}
      </div>

      {/* Two-column editorial layout: sticky index left + 14 sections right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-12 pt-8 md:pt-12 items-start">
        {/* Sticky Left Index */}
        <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-16 max-h-[calc(100svh-5rem)] overflow-y-auto pr-2">
          <nav aria-label="Documentation index" className="flex flex-col gap-6">
            {INDEX_GROUPS.map((grp) => (
              <div key={grp.group} className="flex flex-col">
                <div className="mono text-[11px] text-[var(--muted)] pb-2 border-b border-[var(--line)]">
                  {grp.group}
                </div>
                <ul className="list-none p-0 m-0 flex flex-col">
                  {grp.items.map((item) => {
                    const active = activeId === item.id;
                    return (
                      <li key={item.id} className="border-b border-[var(--line)]">
                        <a
                          href={`#${item.id}`}
                          aria-current={active ? "location" : undefined}
                          className={`flex items-center justify-between gap-3 py-2 text-[14px] transition-colors ${
                            active
                              ? "text-[var(--signal)] font-medium"
                              : "text-[var(--ink)] hover:text-[var(--signal)]"
                          }`}
                        >
                          <ScrambleText text={item.title} durationMs={480} />
                          <span
                            className={`mono text-[11px] ${
                              active ? "text-[var(--signal)]" : "text-[var(--muted)]"
                            }`}
                          >
                            {item.num}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Documentation Sections */}
        <div className="lg:col-span-8 flex flex-col gap-16 min-w-0">
          {/* 1. Introduction */}
          <section id="introduction" className="scroll-mt-16 flex flex-col gap-4">
            <span className="mono text-[12px] text-[var(--signal)]">01 · learn</span>
            <h2 className="heading-section text-[var(--ink)]">introduction</h2>
            <p className="text-[17px] text-[var(--ink)]">
              <strong>remember-code</strong> is a local-first memory for coding
              agents, written in Rust. It stores what you have already solved and
              returns it when a similar task comes up.
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-2 text-[15px] text-[var(--muted)]">
              <li>
                <strong className="text-[var(--ink)]">As an MCP server:</strong>{" "}
                your AI agent (Claude Code, Cursor, Copilot, and others) searches
                and saves memory through tools. No LLM API key is needed for this.
              </li>
              <li>
                <strong className="text-[var(--ink)]">As a CLI assistant:</strong>{" "}
                you run <code className="mono text-[13px] text-[var(--ink)]">remember-code ask</code>{" "}
                in a terminal. This needs an LLM provider (Groq, OpenAI, Gemini,
                Ollama, or any OpenAI-compatible API).
              </li>
            </ul>
            <DocsTable
              headers={["kind", "what it holds", "created by"]}
              rows={[
                [
                  <strong key="pb">Playbook</strong>,
                  "Title, stack tags, summary, template code, gotchas, usage count",
                  <span key="pb-c" className="mono text-[12px]">
                    save, save_playbook, import, GitHub distill
                  </span>,
                ],
                [
                  <strong key="cc">Code chunk</strong>,
                  <span key="cc-w">
                    A slice of a source file, titled{" "}
                    <code className="mono text-[12px]">[Code] owner/repo: path</code>
                  </span>,
                  "GitHub raw indexing",
                ],
              ]}
            />
          </section>

          {/* 2. Why use it */}
          <section
            id="why-use-it"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">02 · learn</span>
            <h2 className="heading-section text-[var(--ink)]">
              why use it (benefits)
            </h2>
            <ul className="list-disc pl-5 flex flex-col gap-2 text-[15px] text-[var(--ink)]">
              <li>
                <strong>Less context per task.</strong> The agent reads a short
                proven pattern instead of many files.
              </li>
              <li>
                <strong>Consistent code.</strong> Your conventions and past bug
                fixes come back with each recall.
              </li>
              <li>
                <strong>Local memory.</strong> Embeddings run on your machine (
                <code className="mono text-[13px]">all-MiniLM-L6-v2</code>, 384
                dimensions) and vectors live in one SQLite file with{" "}
                <code className="mono text-[13px]">sqlite-vec</code>. No cloud
                vector database.
              </li>
              <li>
                <strong>Works across projects.</strong> One database serves every
                repository.
              </li>
              <li>
                <strong>Team sharing.</strong> Export playbooks to JSON and commit
                them.
              </li>
              <li>
                <strong>One-command setup</strong> for six AI clients.
              </li>
            </ul>

            <h3 className="heading-sub text-[var(--ink)] mt-4">
              reported benchmarks
            </h3>
            <p className="text-[14px] text-[var(--muted)]">
              These figures come from the project README and were not re-run for
              this document.
            </p>
            <DocsTable
              headers={["measure (4 tasks on own code)", "without", "with", "change"]}
              rows={[
                ["Live billed tokens", "30,783", "1,702", "94.5% fewer"],
                ["Agent API round-trips", "14", "4", "71.4% fewer"],
                ["Local recall latency", "n/a", "about 7 ms", "n/a"],
              ]}
            />
            <Callout label="note">
              These measure <em>warm memory</em>, where the pattern was saved
              earlier. On unfamiliar code your agent still needs to read the
              source. Your savings will differ.
            </Callout>
          </section>

          {/* 3. Installation */}
          <section
            id="installation"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">03 · learn</span>
            <h2 className="heading-section text-[var(--ink)]">installation</h2>
            <p className="text-[15px] text-[var(--muted)]">
              Prebuilt binaries exist for Windows x86_64, macOS Apple Silicon, and
              Linux x86_64. Intel Macs have no prebuilt binary. The first run that
              uses memory downloads the embedding model, so it needs internet
              access.
            </p>

            <h3 className="heading-sub text-[var(--ink)] mt-2">
              option A: npm (recommended)
            </h3>
            <DocsCodeBlock
              lang="bash"
              code={"npm install -g remember-code\nremember-code connect"}
            />
            <Callout label="pitfall">
              Don&apos;t run <code className="mono text-[12px]">npx remember-code connect</code>.
              It writes a temporary cache path into your client config, which later
              stops working.
            </Callout>

            <h3 className="heading-sub text-[var(--ink)] mt-2">
              option B: cargo
            </h3>
            <DocsCodeBlock
              lang="bash"
              code={
                "cargo binstall remember-code   # prebuilt binary\n# or\ncargo install remember-code    # compile from source\nremember-code connect"
              }
            />

            <h3 className="heading-sub text-[var(--ink)] mt-2">
              option C: one-line installers
            </h3>
            <DocsCodeBlock
              lang="powershell (windows)"
              code="irm https://raw.githubusercontent.com/Purujeet-git/Remember-Code/main/scripts/install.ps1 | iex"
            />
            <DocsCodeBlock
              lang="bash (macos & linux)"
              code="curl -fsSL https://raw.githubusercontent.com/Purujeet-git/Remember-Code/main/scripts/install.sh | sh"
            />
            <p className="text-[14px] text-[var(--muted)]">
              Piping a script into a shell runs it immediately. Read it first if
              you don&apos;t trust the source.
            </p>

            <h3 className="heading-sub text-[var(--ink)] mt-2">
              option D: from source
            </h3>
            <p className="text-[14px] text-[var(--muted)]">
              Needs a Rust toolchain with edition 2024 support.
            </p>
            <DocsCodeBlock
              lang="bash"
              code={
                "git clone https://github.com/Purujeet-git/Remember-Code.git\ncd Remember-Code\ncargo install --path .\nremember-code connect"
              }
            />
          </section>

          {/* 4. Quick Start */}
          <section
            id="quick-start"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">04 · learn</span>
            <h2 className="heading-section text-[var(--ink)]">quick start</h2>

            <h3 className="heading-sub text-[var(--ink)]">
              path 1: give your AI agent a memory
            </h3>
            <ol className="list-decimal pl-5 flex flex-col gap-2 text-[15px] text-[var(--ink)]">
              <li>
                Connect your client:{" "}
                <code className="mono text-[13px]">remember-code connect claude-code</code>{" "}
                (or <code className="mono text-[13px]">cursor</code>,{" "}
                <code className="mono text-[13px]">copilot</code>, and so on).
              </li>
              <li>
                Reload the client. For Claude Code, check with{" "}
                <code className="mono text-[13px]">claude mcp list</code>.
              </li>
              <li>
                Ask your agent:{" "}
                <em>“Save a playbook for how we handle errors in Axum handlers.”</em>
              </li>
              <li>
                Later, ask:{" "}
                <em>“Recall our Axum error handling and add a new route.”</em>
              </li>
            </ol>

            <h3 className="heading-sub text-[var(--ink)] mt-3">
              path 2: use the terminal assistant
            </h3>
            <DocsCodeBlock
              lang="bash"
              code={
                'remember-code config                                   # choose a provider\ncd your-project\nremember-code ask "Add JWT bearer middleware to Axum"  # answer, then confirm file writes\nremember-code save                                     # keep the solution\nremember-code list                                     # see what is stored'
              }
            />
          </section>

          {/* 5. How it works */}
          <section
            id="how-it-works"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">05 · learn</span>
            <h2 className="heading-section text-[var(--ink)]">how it works</h2>
            <DocsCodeBlock
              lang="flow"
              code={
                "Your task\n   |\n   v\nLocal embedding  -->  sqlite-vec search  -->  closest playbooks\n                                                  |\n                         distance < 1.15  --------+--------  otherwise\n                          STRONG HIT                         WEAK MATCH / miss\n                       reuse the pattern                  solve as usual\n                               \\                                /\n                                `-------->  save or update  <--'"
              }
            />
            <ul className="list-disc pl-5 flex flex-col gap-2 text-[15px] text-[var(--muted)]">
              <li>
                <strong className="text-[var(--ink)]">Distance:</strong> lower
                means more similar. Below{" "}
                <code className="mono text-[13px] text-[var(--ink)]">1.15</code>{" "}
                counts as a strong hit and raises the playbook&apos;s usage count.
              </li>
              <li>
                <strong className="text-[var(--ink)]">What is searched:</strong>{" "}
                for a single saved playbook, the embedding is built from title,
                stack, and summary. Write summaries that describe the problem in
                the words you would search with. Imported playbooks and code chunks
                also include the code.
              </li>
              <li>
                <strong className="text-[var(--ink)]">CLI versus MCP:</strong>{" "}
                <code className="mono text-[13px] text-[var(--ink)]">ask</code> uses
                only the single closest match, and only if it is a strong hit. The
                MCP tool returns up to{" "}
                <code className="mono text-[13px] text-[var(--ink)]">top_k</code>{" "}
                matches, labelled strong or weak.
              </li>
            </ul>
          </section>

          {/* 6. Guides */}
          <section
            id="guides"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">06 · learn</span>
            <h2 className="heading-section text-[var(--ink)]">guides</h2>

            <h3 className="heading-sub text-[var(--ink)]">
              write a good playbook
            </h3>
            <ul className="list-disc pl-5 flex flex-col gap-1.5 text-[15px] text-[var(--muted)]">
              <li>Keep one pattern per playbook.</li>
              <li>
                Keep <code className="mono text-[13px] text-[var(--ink)]">template_code</code>{" "}
                to a skeleton (the tool suggests under about 40 lines).
              </li>
              <li>
                Tag the stack with commas:{" "}
                <code className="mono text-[13px] text-[var(--ink)]">rust, axum, jwt</code>.
              </li>
              <li>
                Record real pitfalls in{" "}
                <code className="mono text-[13px] text-[var(--ink)]">gotchas</code>.
              </li>
              <li>Never store secrets.</li>
            </ul>

            <h3 className="heading-sub text-[var(--ink)] mt-3">
              learn from your GitHub repositories
            </h3>
            <DocsCodeBlock
              lang="bash"
              code={
                "remember-code github                          # pick interactively\nremember-code github -r owner/repo            # one repository\nremember-code github -r owner/repo --raw      # index source code directly"
              }
            />
            <DocsTable
              headers={["mode", "what happens", "needs LLM", "best for"]}
              rows={[
                [
                  "Distilled",
                  "An LLM writes 1 to 3 playbooks per repo",
                  "Yes (for the writing)",
                  "Compact architecture memory",
                ],
                [
                  "Raw",
                  "Source files are chunked and embedded",
                  "No LLM calls",
                  "Strict company or team conventions",
                ],
              ]}
            />
            <p className="text-[14px] text-[var(--muted)]">
              Raw indexing details: chunks of about 1,200 characters with 4 lines of
              overlap. Files over 100 KB are skipped, as are build folders and
              binary files. Repositories over 250 files trigger an extra prompt.
              Re-indexing replaces the old chunks. A GitHub token raises the rate
              limit and allows private repositories.
            </p>
            <Callout label="note">
              The <code className="mono text-[12px]">github</code> command currently
              requires an LLM configuration even in raw mode. Choosing Ollama
              during <code className="mono text-[12px]">config</code> needs no key.
            </Callout>

            <h3 className="heading-sub text-[var(--ink)] mt-3">
              share playbooks with a team
            </h3>
            <DocsCodeBlock
              lang="bash"
              code={
                'remember-code export team-playbooks.json --description "Backend conventions"\ngit add team-playbooks.json && git commit -m "Add playbooks"\n\n# teammate\nremember-code import team-playbooks.json\nremember-code import team-playbooks.json --overwrite'
              }
            />
          </section>

          {/* 7. CLI commands */}
          <section
            id="cli-commands"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">
              07 · reference
            </span>
            <h2 className="heading-section text-[var(--ink)]">cli commands</h2>
            <Callout label="before you start">
              <code className="mono text-[12px]">ask</code>,{" "}
              <code className="mono text-[12px]">save</code>,{" "}
              <code className="mono text-[12px]">list</code>,{" "}
              <code className="mono text-[12px]">forget</code>,{" "}
              <code className="mono text-[12px]">forget-repo</code>,{" "}
              <code className="mono text-[12px]">forget-all-code</code>,{" "}
              <code className="mono text-[12px]">github</code>,{" "}
              <code className="mono text-[12px]">export</code>, and{" "}
              <code className="mono text-[12px]">import</code> start the setup
              wizard if no LLM provider is configured.{" "}
              <code className="mono text-[12px]">config</code>,{" "}
              <code className="mono text-[12px]">mcp</code>,{" "}
              <code className="mono text-[12px]">scan</code>,{" "}
              <code className="mono text-[12px]">connect</code>, and{" "}
              <code className="mono text-[12px]">disconnect</code> do not.
            </Callout>

            <h3 className="heading-sub text-[var(--ink)] mt-2">ask</h3>
            <p className="text-[15px] text-[var(--muted)]">
              Answers a coding task using project context and memory.
            </p>
            <DocsCodeBlock
              lang="bash"
              code="remember-code ask <PROMPT> [-f <FILE>]... [--stack <TAGS>] [--repo <NAME>] [--no-scan]"
            />
            <DocsTable
              headers={["option", "meaning"]}
              rows={[
                [
                  <code key="f" className="mono text-[12px]">-f, --file</code>,
                  "Send an existing file as context. Repeatable",
                ],
                [
                  <code key="s" className="mono text-[12px]">--stack</code>,
                  "Only recall entries carrying all these tags",
                ],
                [
                  <code key="r" className="mono text-[12px]">--repo</code>,
                  "Only recall entries whose title or stack contains this text",
                ],
                [
                  <code key="n" className="mono text-[12px]">--no-scan</code>,
                  "Don't send the project tree and manifests",
                ],
              ]}
            />
            <DocsCodeBlock
              lang="bash"
              code={
                'remember-code ask "Add rate limiting" --stack "typescript, express"\nremember-code ask "Refactor the auth handler" -f src/auth.rs --no-scan'
              }
            />
            <p className="text-[14px] text-[var(--muted)]">
              If the reply proposes files, you see a CREATE or UPDATE list and a{" "}
              <code className="mono text-[12px]">[y/N]</code> prompt. Absolute paths
              and <code className="mono text-[12px]">..</code> are rejected. Updates{" "}
              <strong className="text-[var(--ink)]">replace the whole file</strong>,
              so commit your work first.
            </p>

            <h3 className="heading-sub text-[var(--ink)] mt-2">save</h3>
            <p className="text-[15px] text-[var(--muted)]">
              Turns the last <code className="mono text-[12px]">ask</code> session
              into a playbook. If that session had a strong hit, the matched
              playbook is updated instead.
            </p>
            <DocsCodeBlock lang="bash" code="remember-code save" />

            <h3 className="heading-sub text-[var(--ink)] mt-2">scan</h3>
            <p className="text-[15px] text-[var(--muted)]">
              Shows the project context that <code className="mono text-[12px]">ask</code>{" "}
              would send. Uses no LLM tokens. Limits: 3 directory levels, 80
              entries, 4 manifest files, 2,500 characters each. Home and root
              directories are not scanned.
            </p>
            <DocsCodeBlock
              lang="bash"
              code={"remember-code scan\nremember-code scan path/to/project"}
            />

            <h3 className="heading-sub text-[var(--ink)] mt-2">list</h3>
            <p className="text-[15px] text-[var(--muted)]">
              Lists playbooks by usage and indexed repositories with chunk counts.
            </p>
            <DocsCodeBlock lang="bash" code="remember-code list" />

            <h3 className="heading-sub text-[var(--ink)] mt-2">
              forget, forget-repo, forget-all-code
            </h3>
            <DocsCodeBlock
              lang="bash"
              code={
                "remember-code forget 3                 # one playbook by ID\nremember-code forget-repo owner/repo   # one repository's code chunks\nremember-code forget-all-code          # every code chunk"
              }
            />
            <Callout label="pitfall">
              These delete immediately, with no confirmation. Export first if unsure.
            </Callout>

            <h3 className="heading-sub text-[var(--ink)] mt-2">github</h3>
            <DocsCodeBlock
              lang="bash"
              code="remember-code github [-u <USER>] [-r <REPO>]... [--raw]"
            />
            <DocsTable
              headers={["option", "meaning"]}
              rows={[
                [
                  <code key="u" className="mono text-[12px]">-u, --user</code>,
                  "GitHub username to list from",
                ],
                [
                  <code key="r" className="mono text-[12px]">-r, --repo</code>,
                  "Repository to import. Repeatable",
                ],
                [
                  <code key="raw" className="mono text-[12px]">--raw</code>,
                  "Index source code without distilling",
                ],
              ]}
            />

            <h3 className="heading-sub text-[var(--ink)] mt-2">
              export &amp; import
            </h3>
            <DocsCodeBlock
              lang="bash"
              code={
                "remember-code export [OUTPUT] [--stack <TAGS>] [--description <TEXT>]\nremember-code import <INPUT> [--overwrite]"
              }
            />
            <p className="text-[14px] text-[var(--muted)]">
              <code className="mono text-[12px]">OUTPUT</code> defaults to{" "}
              <code className="mono text-[12px]">playbooks.json</code>. Code chunks
              are never exported. Titles are compared ignoring case during import;
              matches are skipped unless{" "}
              <code className="mono text-[12px]">--overwrite</code> is given, which
              updates them and keeps your usage count.
            </p>

            <h3 className="heading-sub text-[var(--ink)] mt-2">config</h3>
            <DocsCodeBlock lang="bash" code="remember-code config" />
            <DocsTable
              headers={["provider", "default model"]}
              rows={[
                ["Groq (default)", <code key="g" className="mono text-[12px]">openai/gpt-oss-120b</code>],
                ["OpenAI", <code key="o" className="mono text-[12px]">gpt-4o-mini</code>],
                ["Google Gemini", <code key="ge" className="mono text-[12px]">gemini-2.5-flash</code>],
                ["Ollama (local)", <code key="ol" className="mono text-[12px]">qwen2.5-coder:7b</code>],
                ["Custom", "You enter the URL, model, and key"],
              ]}
            />
            <Callout label="pitfall">
              Re-running <code className="mono text-[12px]">config</code> rewrites
              the <code className="mono text-[12px]">.env</code> file with only the
              three LLM settings. Saved GitHub settings are removed.
            </Callout>

            <h3 className="heading-sub text-[var(--ink)] mt-2">
              connect, disconnect &amp; mcp
            </h3>
            <DocsCodeBlock
              lang="bash"
              code={
                "remember-code connect [CLIENT] [--local] [--all]\nremember-code disconnect [CLIENT] [--local] [--all]\nremember-code mcp"
              }
            />
            <p className="text-[14px] text-[var(--muted)]">
              <code className="mono text-[12px]">CLIENT</code> is one of{" "}
              <code className="mono text-[12px]">antigravity</code>,{" "}
              <code className="mono text-[12px]">claude-code</code>,{" "}
              <code className="mono text-[12px]">copilot</code> (alias{" "}
              <code className="mono text-[12px]">github-copilot</code>),{" "}
              <code className="mono text-[12px]">cursor</code>,{" "}
              <code className="mono text-[12px]">claude</code>,{" "}
              <code className="mono text-[12px]">windsurf</code>.
            </p>
          </section>

          {/* 8. MCP tools */}
          <section
            id="mcp-tools"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">
              08 · reference
            </span>
            <h2 className="heading-section text-[var(--ink)]">mcp tools</h2>
            <DocsTable
              headers={["tool", "required", "optional", "what it does"]}
              rows={[
                [
                  <code key="t1" className="mono text-[12px] text-[var(--signal)]">recall_playbooks</code>,
                  <code key="r1" className="mono text-[12px]">query</code>,
                  <code key="o1" className="mono text-[12px]">top_k (1-10, def 3), stack, repo</code>,
                  "Semantic search",
                ],
                [
                  <code key="t2" className="mono text-[12px] text-[var(--signal)]">save_playbook</code>,
                  <code key="r2" className="mono text-[12px]">title, stack, summary, template_code</code>,
                  <code key="o2" className="mono text-[12px]">gotchas</code>,
                  "Creates a playbook",
                ],
                [
                  <code key="t3" className="mono text-[12px] text-[var(--signal)]">update_playbook</code>,
                  <code key="r3" className="mono text-[12px]">id, title, stack, summary, template_code</code>,
                  <code key="o3" className="mono text-[12px]">gotchas</code>,
                  "Replaces a playbook's content",
                ],
                [
                  <code key="t4" className="mono text-[12px] text-[var(--signal)]">list_playbooks</code>,
                  "none",
                  "none",
                  "Lists playbooks and repositories",
                ],
                [
                  <code key="t5" className="mono text-[12px] text-[var(--signal)]">forget_playbook</code>,
                  <code key="r5" className="mono text-[12px]">id</code>,
                  "none",
                  "Deletes a playbook",
                ],
                [
                  <code key="t6" className="mono text-[12px] text-[var(--signal)]">forget_github_repo</code>,
                  <code key="r6" className="mono text-[12px]">repo</code>,
                  "none",
                  "Deletes a repository's chunks",
                ],
                [
                  <code key="t7" className="mono text-[12px] text-[var(--signal)]">save_github_config</code>,
                  <code key="r7" className="mono text-[12px]">username</code>,
                  <code key="o7" className="mono text-[12px]">token</code>,
                  "Stores GitHub settings",
                ],
                [
                  <code key="t8" className="mono text-[12px] text-[var(--signal)]">list_github_repos</code>,
                  "none",
                  <code key="o8" className="mono text-[12px]">username</code>,
                  "Lists repositories",
                ],
                [
                  <code key="t9" className="mono text-[12px] text-[var(--signal)]">inspect_github_repo</code>,
                  <code key="r9" className="mono text-[12px]">repo</code>,
                  "none",
                  "Returns tree, README, manifests, and key files",
                ],
                [
                  <code key="t10" className="mono text-[12px] text-[var(--signal)]">index_github_repo_code</code>,
                  <code key="r10" className="mono text-[12px]">repo</code>,
                  <code key="o10" className="mono text-[12px]">confirm, max_files</code>,
                  "Indexes all source code",
                ],
              ]}
            />
            <Callout label="note">
              <code className="mono text-[12px]">update_playbook</code> needs every
              field, not only the changed ones. Omitting{" "}
              <code className="mono text-[12px]">gotchas</code> clears them.{" "}
              <code className="mono text-[12px]">index_github_repo_code</code> first
              returns an estimate and indexes only when called again with{" "}
              <code className="mono text-[12px]">confirm: true</code>.
            </Callout>
            <DocsCodeBlock
              lang="json"
              code='{ "query": "refresh token rotation", "stack": "typescript, express", "top_k": 3 }'
            />

            <h3 className="heading-sub text-[var(--ink)] mt-2">
              stack filter aliases
            </h3>
            <p className="text-[14px] text-[var(--muted)]">
              All requested tags must match. Case, dots, hyphens, and spaces are
              ignored:{" "}
              <code className="mono text-[12px] text-[var(--ink)]">
                rs/rust, ts/tsx/typescript, js/jsx/javascript, py/python, cpp/cc/c++,
                sh/bash/shell, yml/yaml, md/markdown, node/nodejs, next/nextjs,
                react/reactjs
              </code>
              .
            </p>
          </section>

          {/* 9. Client integration */}
          <section
            id="client-integration"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">
              09 · reference
            </span>
            <h2 className="heading-section text-[var(--ink)]">
              client integration
            </h2>
            <DocsTable
              headers={["client", "global config", "--local config", "rules file"]}
              rows={[
                [
                  "Antigravity",
                  <code key="a1" className="mono text-[11px]">~/.gemini/config/mcp_config.json</code>,
                  <code key="a2" className="mono text-[11px]">.agents/mcp_config.json</code>,
                  <code key="a3" className="mono text-[11px]">GEMINI.md</code>,
                ],
                [
                  "Claude Code",
                  <code key="c1" className="mono text-[11px]">~/.claude.json</code>,
                  <code key="c2" className="mono text-[11px]">.mcp.json</code>,
                  <code key="c3" className="mono text-[11px]">CLAUDE.md</code>,
                ],
                [
                  "GitHub Copilot",
                  <code key="g1" className="mono text-[11px]">~/.copilot/mcp-config.json</code>,
                  <code key="g2" className="mono text-[11px]">.mcp.json</code>,
                  <code key="g3" className="mono text-[11px]">copilot-instructions.md</code>,
                ],
                [
                  "Cursor",
                  <code key="u1" className="mono text-[11px]">~/.cursor/mcp.json</code>,
                  <code key="u2" className="mono text-[11px]">.cursor/mcp.json</code>,
                  "none",
                ],
                [
                  "Claude Desktop",
                  <code key="d1" className="mono text-[11px]">OS config/Claude/claude_desktop_config.json</code>,
                  "not supported",
                  "none",
                ],
                [
                  "Windsurf",
                  <code key="w1" className="mono text-[11px]">~/.codeium/windsurf/mcp_config.json</code>,
                  "not supported",
                  "none",
                ],
              ]}
            />
            <p className="text-[14px] text-[var(--muted)]">
              Rules are written between{" "}
              <code className="mono text-[12px]">&lt;!-- remember-code:start --&gt;</code>{" "}
              and{" "}
              <code className="mono text-[12px]">&lt;!-- remember-code:end --&gt;</code>
              , keeping your existing text intact. <code className="mono text-[12px]">--local</code>{" "}
              writes your machine&apos;s full binary path (avoid committing it).
            </p>
            <DocsCodeBlock
              lang="json (manual setup)"
              code={
                '{\n  "mcpServers": {\n    "remember-code": {\n      "command": "remember-code",\n      "args": ["mcp"]\n    }\n  }\n}'
              }
            />
            <DocsCodeBlock
              lang="bash (claude code native cli)"
              code="claude mcp add --scope user --transport stdio remember-code -- remember-code mcp"
            />
          </section>

          {/* 10. Configuration and data */}
          <section
            id="configuration"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">
              10 · reference
            </span>
            <h2 className="heading-section text-[var(--ink)]">
              configuration and data
            </h2>
            <DocsTable
              headers={["variable", "purpose"]}
              rows={[
                [<code key="v1" className="mono text-[12px]">LLM_BASE_URL</code>, "Root of an OpenAI-compatible API"],
                [<code key="v2" className="mono text-[12px]">LLM_API_KEY</code>, "Provider key (ollama for Ollama)"],
                [<code key="v3" className="mono text-[12px]">LLM_MODEL</code>, "Model name"],
                [<code key="v4" className="mono text-[12px]">GITHUB_USERNAME</code>, "Default repository owner"],
                [<code key="v5" className="mono text-[12px]">GITHUB_TOKEN</code>, "Private repositories and higher rate limits"],
                [<code key="v6" className="mono text-[12px]">REMEMBER_CODE_DB</code>, "Custom database path"],
              ]}
            />
            <Callout label="note">
              For the MCP server, set{" "}
              <code className="mono text-[12px]">REMEMBER_CODE_DB</code> in the
              client&apos;s environment. The server picks the database path before
              reading <code className="mono text-[12px]">.env</code>.
            </Callout>
            <DocsTable
              headers={["data", "location"]}
              rows={[
                ["Database (Linux)", <code key="l1" className="mono text-[12px]">~/.config/memory.db</code>],
                ["Database (macOS)", <code key="l2" className="mono text-[12px]">~/Library/Application Support/memory.db</code>],
                ["Database (Windows)", <code key="l3" className="mono text-[12px]">%APPDATA%\memory.db</code>],
                ["Settings", <code key="l4" className="mono text-[12px]">~/.remember_code/.env</code>],
                ["Last session", <code key="l5" className="mono text-[12px]">~/.remember_code/last_session.json</code>],
                ["Model cache", <code key="l6" className="mono text-[12px]">~/.remember_code/fastembed_cache</code>],
              ]}
            />
          </section>

          {/* 11. Playbook pack format */}
          <section
            id="pack-format"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">
              11 · reference
            </span>
            <h2 className="heading-section text-[var(--ink)]">
              playbook pack format
            </h2>
            <DocsCodeBlock
              lang="json"
              code={
                '{\n  "version": 1,\n  "description": "Backend conventions",\n  "playbooks": [\n    {\n      "title": "Axum error type",\n      "stack": "rust, axum",\n      "summary": "Return consistent JSON errors from Axum handlers.",\n      "template_code": "struct AppError(anyhow::Error);",\n      "gotchas": ["Don\'t expose internal error text to clients"]\n    }\n  ]\n}'
              }
            />
            <p className="text-[14px] text-[var(--muted)]">
              <code className="mono text-[12px]">version</code> must be{" "}
              <code className="mono text-[12px]">1</code>.{" "}
              <code className="mono text-[12px]">description</code> and{" "}
              <code className="mono text-[12px]">gotchas</code> are optional.
              Entries with an empty title are skipped.
            </p>
          </section>

          {/* 12. Troubleshooting */}
          <section
            id="troubleshooting"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">12 · help</span>
            <h2 className="heading-section text-[var(--ink)]">troubleshooting</h2>
            <DocsTable
              headers={["problem", "what to try"]}
              rows={[
                ["Client doesn't show the server", "Reload the client, then check the command path in its config"],
                ["Path contains _npx", "Install globally, then run connect again"],
                ["No clients detected", "Name one: remember-code connect cursor"],
                ["Error with connect --local", "Name a client that supports local config"],
                ["Invalid JSON in ...", "Fix the syntax in that client's config file"],
                ["First recall is slow", "The model is downloading or loading"],
                ["Setup wizard appears on list", "Run config; Ollama needs no key"],
                ["Filtered recall finds nothing", "Remove --repo or --stack and try again"],
                ["No recent session found", "Run ask before save"],
                ["LLM API error", "Check key, model, and base URL"],
                ["GitHub rate limit", "Add a token; partial results are kept"],
              ]}
            />
          </section>

          {/* 13. Security and privacy */}
          <section
            id="security"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">13 · help</span>
            <h2 className="heading-section text-[var(--ink)]">
              security and privacy
            </h2>
            <ul className="list-disc pl-5 flex flex-col gap-2 text-[15px] text-[var(--muted)]">
              <li>Memory search and embeddings stay on your machine.</li>
              <li>
                <strong className="text-[var(--ink)]">
                  Not everything is offline.
                </strong>{" "}
                <code className="mono text-[12px]">ask</code> and{" "}
                <code className="mono text-[12px]">save</code> send your prompt,
                context, and files to your LLM provider. GitHub distilling sends
                repository contents to it too. In MCP mode, recalled text goes to
                your agent&apos;s model.
              </li>
              <li>
                The scanner skips dotfiles such as{" "}
                <code className="mono text-[12px]">.env</code>, but sends manifest
                contents. Check with <code className="mono text-[12px]">scan</code>.
              </li>
              <li>
                API keys and tokens are stored as plain text in{" "}
                <code className="mono text-[12px]">.env</code>. Use a read-only,
                narrowly scoped GitHub token.
              </li>
              <li>
                Treat imported packs like code from a stranger. Your agent is told
                to follow recalled playbooks, so review them first.
              </li>
            </ul>
          </section>

          {/* 14. Contributing and testing */}
          <section
            id="contributing"
            className="scroll-mt-16 pt-12 border-t border-[var(--line)] flex flex-col gap-4"
          >
            <span className="mono text-[12px] text-[var(--signal)]">14 · help</span>
            <h2 className="heading-section text-[var(--ink)]">
              contributing and testing
            </h2>
            <DocsCodeBlock
              lang="bash"
              code={
                "cargo test                                   # all tests\ncargo test --test mcp_integration            # MCP, scanner and filter tests\ncargo test --test api_savings_benchmark benchmark_context_and_roundtrip_savings -- --nocapture"
              }
            />
            <p className="text-[14px] text-[var(--muted)]">
              The live benchmark needs{" "}
              <code className="mono text-[12px]">BENCH_API_KEY</code>,{" "}
              <code className="mono text-[12px]">BENCH_BASE_URL</code>, and{" "}
              <code className="mono text-[12px]">BENCH_MODEL</code>, and may cost
              money:
            </p>
            <DocsCodeBlock
              lang="bash"
              code="cargo test --test api_savings_benchmark benchmark_live_llm_api_usage -- --ignored --nocapture"
            />
            <DocsTable
              headers={["source path", "responsibility"]}
              rows={[
                [<code key="s1" className="mono text-[12px]">src/main.rs, src/cli.rs</code>, "Commands and arguments"],
                [<code key="s2" className="mono text-[12px]">src/mcp.rs</code>, "MCP server"],
                [<code key="s3" className="mono text-[12px]">src/memory/</code>, "Embeddings and vector store"],
                [<code key="s4" className="mono text-[12px]">src/agent/</code>, "LLM client, distilling, file writing"],
                [<code key="s5" className="mono text-[12px]">src/connect.rs</code>, "Client setup"],
                [<code key="s6" className="mono text-[12px]">src/github.rs</code>, "Repository indexing"],
                [<code key="s7" className="mono text-[12px]">src/context.rs</code>, "Project scanner"],
                [<code key="s8" className="mono text-[12px]">src/pack.rs</code>, "Export and import"],
              ]}
            />
            <p className="text-[14px] text-[var(--muted)]">
              Licensed under MIT. Read{" "}
              <code className="mono text-[12px]">AGENTS.md</code> and{" "}
              <code className="mono text-[12px]">SKILLS.md</code> before
              contributing.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
