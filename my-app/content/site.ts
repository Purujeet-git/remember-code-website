export type DiagramNode = {
  id: string;
  label: string;
  detail: string;
  stage: string;
  description: string;
  command: string;
};

export type SetupStep = {
  number: string;
  title: string;
  description: string;
  command: string;
};

export type InstallOption = {
  id: string;
  label: string;
  note: string;
  commands: string[];
};

export type CompareVerb = {
  verb: string;
  before: string;
  after: string;
};

export type CliCommand = {
  name: string;
  group: "core" | "mcp" | "memory" | "github" | "sharing";
  usage: string;
  description: string;
  cost: string;
};

export type McpTool = {
  name: string;
  params: string;
  description: string;
};

export type McpClientInfo = {
  name: string;
  target: string;
  globalConfig: string;
  localConfig: string;
  rulesFile: string;
};

export type TerminalLine = {
  kind: "cmd" | "out" | "accent" | "muted" | "ok" | "diff-add";
  text: string;
};

export type ShowcaseCapture = {
  id: string;
  tab: string;
  windowTitle: string;
  badge: string;
  summary: string;
  lines: TerminalLine[];
  caption: string;
};

export type LiveBenchmarkRow = {
  scenario: string;
  targetPrompt: number;
  rememberPrompt: number;
  promptSavedPct: number;
  targetCompletion: number;
  rememberCompletion: number;
  totalSavedPct: number;
};

export type OfflineBenchmarkRow = {
  scenario: string;
  fullRepo: number;
  targetFiles: number;
  rememberCode: number;
  vsTargetPct: number;
  vsFullRepoPct: number;
  latencyMs: number;
};

export const site = {
  name: "remember-code",
  tagline: "local-first procedural memory for AI coding agents.",
  repoUrl: "https://github.com/Purujeet-git/Remember-Code",
  npmUrl: "https://www.npmjs.com/package/remember-code",
  cratesUrl: "https://crates.io/crates/remember-code",
  releasesUrl: "https://github.com/Purujeet-git/Remember-Code/releases/latest",
  license: "MIT",
  versionNote: "v0.2.2 (Cargo.toml) · v0.2.1 (npm wrapper)",

  nav: {
    links: [
      { label: "problem", href: "#problem" },
      { label: "shift", href: "#shift" },
      { label: "commands", href: "#commands" },
      { label: "setup", href: "#setup" },
      { label: "compare", href: "#compare" },
      { label: "system", href: "#system" },
      { label: "cli & mcp", href: "#showcase" },
      { label: "benchmarks", href: "#benchmarks" },
      { label: "pricing", href: "#pricing" },
    ],
    docsLabel: "documentation",
    docsHref: "/docs",
    secondaryLabel: "github",
    secondaryHref: "https://github.com/Purujeet-git/Remember-Code",
    primaryLabel: "install",
    primaryHref: "#setup",
  },

  hero: {
    headline:
      "remember-code turns solved engineering work into local, reusable agent memory.",
    facts: [
      "~7.0 ms local recall via sqlite-vec and fastembed ONNX. zero external embedding API calls.",
      "94.5% fewer total billed LLM tokens across 4 real tasks on its own Rust codebase.",
    ],
    ctaPrimary: { label: "install free", href: "#setup" },
    ctaSecondary: {
      label: "read the docs",
      href: "https://github.com/Purujeet-git/Remember-Code#readme",
    },
    quickCommand: "npm install -g remember-code && remember-code connect",
  },

  problem: {
    heading: "the problem",
    lead: "generating code is only one part of working with AI.",
    paragraphs: [
      "generating code is only one part of working with AI. every new session starts from zero: your agent searches the same folders, reads the same source files, repeats the same mistakes, and bills you for thousands of input tokens to relearn patterns you already solved. the models got smarter. the memory model did not.",
    ],
    comparison: {
      baselineLabel: "targeted file reads (4 real tasks)",
      baselineTokens: 29764,
      rememberLabel: "remember-code warm recall (4 real tasks)",
      rememberTokens: 873,
      savedLabel: "97.1% fewer prompt tokens · 94.5% fewer total billed tokens",
      source: "measured via tests/api_savings_benchmark.rs on gemini-3.5-flash-lite",
    },
  },

  solution: {
    heading: "the shift",
    text: "remember-code turns proven fixes and codebase conventions into local playbooks inside sqlite-vec, searched on your machine in ~7 ms with zero embedding API calls. not another cloud database in the stack. the memory layer behind your CLI and MCP agents.",
  },

  system: {
    heading: "the system",
    subtitle:
      "five connected stages form one local loop. each solved task feeds the next recall, keeping memory compact and grounded in real code.",
    nodes: [
      {
        id: "intent",
        label: "intent",
        detail: "recall_playbooks",
        stage: "01",
        command: "recall_playbooks(query, stack, repo, top_k)",
        description:
          "before scanning files, the CLI or MCP client embeds the task locally and queries sqlite-vec with optional --repo and --stack alias filters.",
      },
      {
        id: "logic",
        label: "logic",
        detail: "playbooks + code",
        stage: "02",
        command: "HIT_THRESHOLD = distance < 1.15",
        description:
          "strong hits return a compact summary, proven template code, and concrete gotchas — skipping tens of thousands of raw source tokens.",
      },
      {
        id: "validation",
        label: "validation",
        detail: "safe local scan",
        stage: "03",
        command: "remember-code scan --no-secrets",
        description:
          "the workspace scanner adds safe manifests and directory structure while skipping .env, dotfiles, secrets, target/, node_modules/, and .git/.",
      },
      {
        id: "live",
        label: "live",
        detail: "apply + track",
        stage: "04",
        command: "usage_count += 1 // on strong hit",
        description:
          "the agent writes the change with fewer round-trips (14 → 4 in benchmarks) while remember-code increments usage_count on proven playbooks.",
      },
      {
        id: "feedback",
        label: "feedback",
        detail: "distill + share",
        stage: "05",
        command: "remember-code save | export pack.json",
        description:
          "new fixes distill into updated playbooks locally and export to portable .json packs so teammates start with warm memory on day one.",
      },
    ] satisfies DiagramNode[],
  },

  setup: {
    heading: "setup",
    subtitle: "three steps from install to warm local recall across every MCP client.",
    steps: [
      {
        number: "01",
        title: "install the binary",
        description:
          "pull the prebuilt native Rust binary for Windows (x86_64), macOS Apple Silicon (arm64), or Linux (x86_64) via npm, cargo-binstall, or a one-line installer.",
        command: "npm install -g remember-code",
      },
      {
        number: "02",
        title: "connect your clients",
        description:
          "patch MCP configs atomically for Antigravity, Claude Code, GitHub Copilot, Cursor, Claude Desktop, and Windsurf, and sync recall-first rules into GEMINI.md and CLAUDE.md.",
        command: "remember-code connect",
      },
      {
        number: "03",
        title: "recall, distill, share",
        description:
          "let your agent call recall_playbooks automatically with zero API key needed, or run remember-code ask, save, and export from the terminal.",
        command: "remember-code export team-playbooks.json",
      },
    ] satisfies SetupStep[],
    installOptions: [
      {
        id: "npm",
        label: "npm (recommended)",
        note: "Zero build tools, no postinstall scripts. Uses platform optionalDependencies so MCP launches the native Rust binary directly. Avoid npx for connect (ephemeral _npx cache).",
        commands: ["npm install -g remember-code", "remember-code connect"],
      },
      {
        id: "cargo",
        label: "cargo / crates.io",
        note: "Download prebuilt GitHub Release binaries in ~5s with cargo-binstall, or compile locally from crates.io.",
        commands: [
          "cargo binstall remember-code",
          "remember-code connect",
          "# or compile from source:",
          "cargo install remember-code",
        ],
      },
      {
        id: "windows",
        label: "windows (powershell)",
        note: "No Node or Rust required. Downloads the Windows x86_64 release binary, updates PATH, and runs remember-code connect.",
        commands: [
          "irm https://raw.githubusercontent.com/Purujeet-git/Remember-Code/main/scripts/install.ps1 | iex",
        ],
      },
      {
        id: "unix",
        label: "macos arm64 / linux",
        note: "No Node or Rust required. Note: Intel macOS (x86_64-apple-darwin) prebuilts are not published because ort-sys does not ship Intel Mac binaries.",
        commands: [
          "curl -fsSL https://raw.githubusercontent.com/Purujeet-git/Remember-Code/main/scripts/install.sh | sh",
        ],
      },
      {
        id: "source",
        label: "build from source",
        note: "Requires Rust 2024 edition.",
        commands: [
          "git clone https://github.com/Purujeet-git/Remember-Code.git",
          "cd Remember-Code",
          "cargo install --path .",
          "remember-code connect",
        ],
      },
    ] satisfies InstallOption[],
    apiKeyNote:
      "Using remember-code as an MCP server requires zero external LLM API keys. Run remember-code config only for the standalone ask/save CLI assistant (Groq, OpenAI, Google Gemini, local Ollama, or custom OpenAI-compatible API) or private GitHub repos.",
  },

  showcase: {
    heading: "cli & mcp in action",
    subtitle:
      "every command and tool call is built for low-token, local-first workflows. simulated terminal captures below mirror the exact commands and outputs defined in src/cli.rs, src/connect.rs, and src/mcp.rs — drop real screenshots into public/screenshots/ whenever ready.",
    captures: [
      {
        id: "connect",
        tab: "connect",
        windowTitle: "terminal — remember-code connect",
        badge: "simulated capture",
        summary:
          "One command locates the compiled binary (and warns if run from an ephemeral _npx cache), updates every detected MCP config without overwriting other servers, and inserts idempotent marker-delimited rules.",
        caption: "Cleanly reversible with remember-code disconnect --all.",
        lines: [
          { kind: "cmd", text: "$ remember-code connect" },
          { kind: "muted", text: "Resolving native binary path (npx cache guard: ok)" },
          { kind: "ok", text: "✓ antigravity   → ~/.gemini/config/mcp_config.json" },
          { kind: "diff-add", text: "  + synced block → ~/.gemini/GEMINI.md (remember-code:start..end)" },
          { kind: "ok", text: "✓ claude-code   → ~/.claude.json" },
          { kind: "diff-add", text: "  + synced block → ~/.claude/CLAUDE.md (remember-code:start..end)" },
          { kind: "ok", text: "✓ cursor        → ~/.cursor/mcp.json" },
          { kind: "ok", text: "✓ windsurf      → ~/.codeium/windsurf/mcp_config.json" },
          { kind: "muted", text: "Existing MCP servers preserved. Zero API key required." },
        ],
      },
      {
        id: "mcp",
        tab: "mcp recall",
        windowTitle: "stdio — json-rpc 2.0 (remember-code mcp)",
        badge: "simulated capture",
        summary:
          "Your AI agent calls recall_playbooks before grepping or reading multiple source files. Scoped stack and repo filters normalize aliases (ts ↔ typescript, rs ↔ rust, py ↔ python, nextjs ↔ next.js) safely.",
        caption: "Local ONNX embedding + sqlite-vec lookup completes in ~7.0 ms average.",
        lines: [
          { kind: "cmd", text: '→ tools/call  "recall_playbooks"' },
          { kind: "muted", text: '  args: { "query": "MCP JSON-RPC tool handler", "stack": "rs", "top_k": 3 }' },
          { kind: "out", text: "← result  (7.1 ms · 0 embedding API calls · 186 tokens)" },
          { kind: "accent", text: "### Playbook #14 — MCP JSON-RPC Tool Handler [STRONG HIT | distance: 0.94 | used 4x]" },
          { kind: "out", text: "Stack: rust, mcp" },
          { kind: "out", text: "Summary: Dispatch tools/call over stdio with explicit JSON-RPC error codes." },
          { kind: "ok", text: "usage_count incremented locally (4 → 5). Full file read skipped." },
        ],
      },
      {
        id: "scan",
        tab: "scan",
        windowTitle: "terminal — remember-code scan",
        badge: "simulated capture",
        summary:
          "Preview exactly what workspace context remember-code gathers before calling any LLM. Spends 0 tokens and skips .env files, secrets, dotfiles, target/, node_modules/, and .git/.",
        caption: "Pass --no-scan to remember-code ask to send only explicit -f files.",
        lines: [
          { kind: "cmd", text: "$ remember-code scan" },
          { kind: "out", text: "Detected stack: rust" },
          { kind: "out", text: "Safe manifests: Cargo.toml" },
          { kind: "muted", text: "Excluded: .env, dotfiles, secrets, target/, node_modules/, .git/" },
          { kind: "out", text: "Tree (bounded):" },
          { kind: "out", text: "  src/ { main.rs, cli.rs, config.rs, connect.rs, context.rs," },
          { kind: "out", text: "         github.rs, mcp.rs, models.rs, pack.rs, agent/, memory/ }" },
          { kind: "ok", text: "0 LLM tokens spent. Ready for ask or playbook distillation." },
        ],
      },
      {
        id: "ask-save",
        tab: "ask & save",
        windowTitle: "terminal — remember-code ask / save",
        badge: "simulated capture",
        summary:
          "Optional standalone CLI assistant wired to Groq, OpenAI, Gemini, local Ollama, or any OpenAI-compatible API. Checks local memory first, then distills successful sessions into compact playbooks.",
        caption: "Scoped recall supports both --stack and --repo flags.",
        lines: [
          { kind: "cmd", text: '$ remember-code ask "Add JWT bearer middleware" --stack "rust, axum"' },
          { kind: "accent", text: "Matched playbook #7 (distance 0.89 · strong hit) — reusing template & gotchas" },
          { kind: "out", text: "Context sent: 218 tk (skipped full repo scan)" },
          { kind: "out", text: "Proposed edits applied via XML file applier." },
          { kind: "cmd", text: "$ remember-code save" },
          { kind: "ok", text: "Distilled last_session.json → saved Playbook #18 to ~/.remember_code/memory.db" },
        ],
      },
      {
        id: "pack",
        tab: "export / import",
        windowTitle: "terminal — team playbook packs (.json)",
        badge: "simulated capture",
        summary:
          "Share curated playbooks in Git without raw [Code] repository chunks. Idempotent import skips matching titles by default, or updates in place with --overwrite while preserving local usage_count.",
        caption: "Pack schema version = 1 (src/pack.rs).",
        lines: [
          { kind: "cmd", text: '$ remember-code export rust-pack.json --stack "rust" --description "Core backend conventions"' },
          { kind: "ok", text: "Exported curated playbooks (raw [Code] chunks excluded) → rust-pack.json" },
          { kind: "cmd", text: "$ remember-code import rust-pack.json --overwrite" },
          { kind: "out", text: "Version check: 1 == PACK_VERSION (1)" },
          { kind: "ok", text: "Import complete — existing usage_count preserved for updated titles." },
        ],
      },
    ] satisfies ShowcaseCapture[],

    cliCommands: [
      {
        name: "ask",
        group: "core",
        usage: 'remember-code ask "<prompt>" [-f file] [--stack s] [--repo r] [--no-scan]',
        description: "Query local memory first, optionally auto-scan safe manifests, and run the CLI coding assistant.",
        cost: "local recall + BYO LLM",
      },
      {
        name: "scan",
        group: "core",
        usage: "remember-code scan [path]",
        description: "Preview detected stack, safe manifests, and bounded directory tree.",
        cost: "0 tokens",
      },
      {
        name: "save",
        group: "memory",
        usage: "remember-code save",
        description: "Distill the last CLI session into a new playbook or evolve the matched playbook.",
        cost: "BYO LLM",
      },
      {
        name: "list",
        group: "memory",
        usage: "remember-code list",
        description: "List curated playbooks (ranked by usage_count) and indexed GitHub repositories.",
        cost: "0 tokens",
      },
      {
        name: "forget",
        group: "memory",
        usage: "remember-code forget <id>",
        description: "Delete a single playbook by ID from sqlite-vec.",
        cost: "0 tokens",
      },
      {
        name: "forget-repo",
        group: "github",
        usage: "remember-code forget-repo <owner/repo>",
        description: "Remove all indexed raw-code chunks for one GitHub repository.",
        cost: "0 tokens",
      },
      {
        name: "forget-all-code",
        group: "github",
        usage: "remember-code forget-all-code",
        description: "Clear all raw GitHub code chunks while keeping curated playbooks.",
        cost: "0 tokens",
      },
      {
        name: "github",
        group: "github",
        usage: "remember-code github [-u user] [-r owner/repo] [--raw]",
        description: "Connect GitHub, preview repo size & chunk counts, and distill or embed code directly.",
        cost: "0 tokens (--raw)",
      },
      {
        name: "config",
        group: "core",
        usage: "remember-code config",
        description: "Run the interactive wizard for LLM provider (Groq, OpenAI, Gemini, Ollama, Custom) and GitHub token.",
        cost: "0 tokens",
      },
      {
        name: "mcp",
        group: "mcp",
        usage: "remember-code mcp",
        description: "Start the JSON-RPC 2.0 stdio MCP server exposing all 7 tools to AI clients.",
        cost: "0 API key",
      },
      {
        name: "connect",
        group: "mcp",
        usage: "remember-code connect [client] [--local] [--all]",
        description: "Atomically register remember-code in detected MCP clients and sync recall-first rules.",
        cost: "0 tokens",
      },
      {
        name: "disconnect",
        group: "mcp",
        usage: "remember-code disconnect [client] [--local] [--all]",
        description: "Cleanly remove MCP entries and only the managed remember-code rule block.",
        cost: "0 tokens",
      },
      {
        name: "export",
        group: "sharing",
        usage: "remember-code export [file.json] [--stack s] [--description d]",
        description: "Export curated playbooks to a portable JSON pack (skips raw [Code] chunks).",
        cost: "0 tokens",
      },
      {
        name: "import",
        group: "sharing",
        usage: "remember-code import <file.json> [--overwrite]",
        description: "Import a shared JSON pack idempotently, preserving local usage_count on overwrite.",
        cost: "0 tokens",
      },
    ] satisfies CliCommand[],

    mcpTools: [
      {
        name: "recall_playbooks",
        params: "query, repo?, stack?, top_k?",
        description: "Semantic vector search over playbooks and indexed code. Auto-increments usage_count on strong hits (distance < 1.15).",
      },
      {
        name: "save_playbook",
        params: "title, stack, summary, template_code, gotchas",
        description: "Persist a new reusable playbook with local 384-d ONNX embeddings.",
      },
      {
        name: "update_playbook",
        params: "id, ...",
        description: "Evolve an existing playbook in place when a convention changes or a new gotcha is uncovered.",
      },
      {
        name: "list_playbooks",
        params: "none",
        description: "Return curated playbooks ordered by usage_count along with indexed repository summaries.",
      },
      {
        name: "forget_playbook",
        params: "id",
        description: "Remove an outdated playbook and its vector entry by ID.",
      },
      {
        name: "list_github_repos",
        params: "none",
        description: "List accessible GitHub repositories available to distill or index.",
      },
      {
        name: "index_github_repo_code",
        params: "repo, confirm",
        description: "Preview file/chunk counts first, then fetch, chunk, embed locally, and index a repo into sqlite-vec.",
      },
    ] satisfies McpTool[],

    clients: [
      {
        name: "Google Antigravity",
        target: "antigravity",
        globalConfig: "~/.gemini/config/mcp_config.json",
        localConfig: ".agents/mcp_config.json",
        rulesFile: "~/.gemini/GEMINI.md / ./GEMINI.md",
      },
      {
        name: "Claude Code",
        target: "claude-code",
        globalConfig: "~/.claude.json",
        localConfig: ".mcp.json",
        rulesFile: "~/.claude/CLAUDE.md / ./CLAUDE.md",
      },
      {
        name: "GitHub Copilot",
        target: "copilot",
        globalConfig: "~/.copilot/mcp-config.json",
        localConfig: ".mcp.json",
        rulesFile: "~/.copilot/copilot-instructions.md / .github/copilot-instructions.md",
      },
      {
        name: "Cursor",
        target: "cursor",
        globalConfig: "~/.cursor/mcp.json",
        localConfig: ".cursor/mcp.json",
        rulesFile: "—",
      },
      {
        name: "Claude Desktop",
        target: "claude",
        globalConfig: "OS config dir / Claude/claude_desktop_config.json",
        localConfig: "Global only",
        rulesFile: "—",
      },
      {
        name: "Windsurf",
        target: "windsurf",
        globalConfig: "~/.codeium/windsurf/mcp_config.json",
        localConfig: "Global only",
        rulesFile: "—",
      },
    ] satisfies McpClientInfo[],

    architectureTree: [
      "src/main.rs           CLI entrypoint & orchestration",
      "src/cli.rs            Clap subcommands (14 commands)",
      "src/config.rs         Setup wizard, .env & DB path resolution",
      "src/connect.rs        Atomic MCP connect, npx guard & rules sync",
      "src/context.rs        Bounded, secret-safe manifest & tree scanner",
      "src/github.rs         GitHub API fetcher & source chunker",
      "src/mcp.rs            JSON-RPC 2.0 stdio MCP server (7 tools)",
      "src/pack.rs           Portable .json pack export / import",
      "src/models.rs         Playbook & SearchMatch domain models",
      "src/agent/            LLM client, session distiller & XML applier",
      "src/memory/           fastembed ONNX cache, sqlite-vec & filters",
      "tests/                mcp_integration.rs & api_savings_benchmark.rs",
    ],
    storageNote:
      "All embeddings and vector state live globally under ~/.remember_code/ (memory.db overrideable via REMEMBER_CODE_DB, plus fastembed_cache) — zero .fastembed_cache/ folders dropped inside your repositories.",
  },

  compare: {
    heading: "before and after",
    subtitle: "five daily verbs, before and after local procedural memory.",
    rows: [
      {
        verb: "create",
        before: "prompt an agent cold and let it guess your project patterns from scratch.",
        after: "recall a proven playbook with template code and gotchas in ~7 ms.",
      },
      {
        verb: "commit",
        before: "solved bugs and hard-won fixes vanish when the chat window closes.",
        after: "distill the fix into a compact playbook so the next task starts warm.",
      },
      {
        verb: "connect",
        before: "hand-edit JSON paths per IDE and risk GUI $PATH or _npx cache bugs.",
        after: "run remember-code connect once to patch configs and sync rules atomically.",
      },
      {
        verb: "operate",
        before: "re-read 4,000–10,000 tokens of source files across 14 agent round-trips.",
        after: "ship with 873 prompt tokens total across 4 tasks and 71.4% fewer API calls.",
      },
      {
        verb: "scale",
        before: "each developer rebuilds prompts and repeats the same costly agent mistakes.",
        after: "commit a versioned .json playbook pack so the whole team shares conventions.",
      },
    ] satisfies CompareVerb[],
  },

  benchmarks: {
    heading: "api cost & token benchmarks",
    subtitle:
      "measured across 4 real engineering tasks on Purujeet-git/Remember-Code's own src/ codebase via tests/api_savings_benchmark.rs. no invented projections.",
    summaryStats: [
      { value: "94.5%", label: "total billed tokens saved (live API)" },
      { value: "97.1%", label: "prompt tokens saved (29,764 → 873)" },
      { value: "71.4%", label: "fewer agentic round-trips (14 → 4)" },
      { value: "7.0 ms", label: "avg local recall latency (0 API calls)" },
    ],
    liveModel: "gemini-3.5-flash-lite",
    liveTotals: {
      promptBefore: 29764,
      promptAfter: 873,
      promptSavedPct: 97.1,
      completionBefore: 1019,
      completionAfter: 829,
      completionSavedPct: 18.6,
      totalBefore: 30783,
      totalAfter: 1702,
      totalSavedPct: 94.5,
    },
    liveRows: [
      {
        scenario: "SQLite-Vec Batch Mutation",
        targetPrompt: 5936,
        rememberPrompt: 232,
        promptSavedPct: 96.1,
        targetCompletion: 255,
        rememberCompletion: 207,
        totalSavedPct: 94.2,
      },
      {
        scenario: "MCP JSON-RPC Tool Handler",
        targetPrompt: 11068,
        rememberPrompt: 249,
        promptSavedPct: 97.8,
        targetCompletion: 255,
        rememberCompletion: 207,
        totalSavedPct: 96.7,
      },
      {
        scenario: "Safe Workspace Context Scanner",
        targetPrompt: 5845,
        rememberPrompt: 205,
        promptSavedPct: 96.5,
        targetCompletion: 255,
        rememberCompletion: 207,
        totalSavedPct: 91.9,
      },
      {
        scenario: "Idempotent JSON Pack Export/Import",
        targetPrompt: 6915,
        rememberPrompt: 187,
        promptSavedPct: 97.3,
        targetCompletion: 254,
        rememberCompletion: 208,
        totalSavedPct: 93.3,
      },
    ] satisfies LiveBenchmarkRow[],
    offlineTotals: {
      vsTargetBefore: 25178,
      vsTargetAfter: 668,
      vsTargetSavedPct: 97.3,
      vsFullRepoBefore: 130264,
      vsFullRepoAfter: 668,
      vsFullRepoSavedPct: 99.5,
      roundTripsBefore: 14,
      roundTripsAfter: 4,
      roundTripsSavedPct: 71.4,
      avgLatencyMs: 7.0,
    },
    offlineRows: [
      {
        scenario: "SQLite-Vec Batch Mutation",
        fullRepo: 32566,
        targetFiles: 4598,
        rememberCode: 173,
        vsTargetPct: 96.2,
        vsFullRepoPct: 99.5,
        latencyMs: 6.8,
      },
      {
        scenario: "MCP JSON-RPC Tool Handler",
        fullRepo: 32566,
        targetFiles: 9790,
        rememberCode: 186,
        vsTargetPct: 98.1,
        vsFullRepoPct: 99.4,
        latencyMs: 7.1,
      },
      {
        scenario: "Safe Workspace Context Scanner",
        fullRepo: 32566,
        targetFiles: 4361,
        rememberCode: 155,
        vsTargetPct: 96.4,
        vsFullRepoPct: 99.5,
        latencyMs: 6.4,
      },
      {
        scenario: "Idempotent JSON Pack Export/Import",
        fullRepo: 32566,
        targetFiles: 6429,
        rememberCode: 154,
        vsTargetPct: 97.6,
        vsFullRepoPct: 99.5,
        latencyMs: 7.5,
      },
    ] satisfies OfflineBenchmarkRow[],
    methodologyNote:
      "Warm-memory methodology: these numbers measure recurring tasks where patterns were already distilled locally or imported via a .json playbook pack. First-time exploratory debugging on unfamiliar code still benefits from reading full source files.",
    reproduceCommands: [
      "cargo test --test api_savings_benchmark benchmark_context_and_roundtrip_savings -- --nocapture",
      "cargo test --test api_savings_benchmark benchmark_live_llm_api_usage -- --ignored --nocapture",
    ],
  },

  pricing: {
    heading: "pricing",
    subtitle: "open-source local memory is free forever. hosted or team tiers are marked TODO until confirmed.",
    plans: [
      {
        name: "local & open source",
        price: "$0",
        period: "MIT license · forever",
        ctaLabel: "install free",
        ctaHref: "#setup",
        rows: [
          { label: "local sqlite-vec + fastembed", value: "included" },
          { label: "MCP server (6 clients)", value: "included" },
          { label: "CLI assistant (ask / scan / save)", value: "included" },
          { label: "GitHub repo distilling & indexing", value: "included" },
          { label: "portable .json team packs", value: "included" },
          { label: "cloud sync & team controls", value: "git-based (.json)" },
          { label: "telemetry / hosted vector DB", value: "none" },
        ],
      },
      {
        name: "team / hosted",
        price: "TODO",
        period: "confirm if planned",
        ctaLabel: "TODO: contact",
        ctaHref: "#footer",
        rows: [
          { label: "local sqlite-vec + fastembed", value: "included" },
          { label: "MCP server (6 clients)", value: "included" },
          { label: "CLI assistant (ask / scan / save)", value: "included" },
          { label: "GitHub repo distilling & indexing", value: "included" },
          { label: "portable .json team packs", value: "included" },
          { label: "cloud sync & team controls", value: "TODO" },
          { label: "telemetry / hosted vector DB", value: "TODO" },
        ],
      },
    ],
    addons: [
      { label: "external embedding API", value: "$0 — 100% local ONNX (fastembed)" },
      { label: "vector database hosting", value: "$0 — local sqlite-vec file" },
      {
        label: "standalone CLI LLM provider",
        value: "optional — bring your own key (Groq, OpenAI, Gemini, Ollama, custom)",
      },
    ],
  },

  quote: {
    heading: "why it exists",
    text: "“trying to build a pipeline of sorts in which once you code it gets saved if it works and then it can be reused again when needed trying to reduce api cost and help the AI have context before starting everything from scratch.”",
    author: "Purujeet-git",
    role: "repository description · TODO: replace with an approved founder quote & full name",
  },

  footer: {
    email: "TODO@example.com",
    emailNote: "TODO: replace with real contact email",
    termsHref: "#footer",
    privacyHref: "#footer",
    social: [
      { label: "github", href: "https://github.com/Purujeet-git/Remember-Code" },
      { label: "npm", href: "https://www.npmjs.com/package/remember-code" },
      { label: "crates.io", href: "https://crates.io/crates/remember-code" },
      { label: "releases", href: "https://github.com/Purujeet-git/Remember-Code/releases/latest" },
    ],
  },
} as const;
