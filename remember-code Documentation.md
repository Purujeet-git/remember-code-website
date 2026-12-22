# remember-code Documentation

Based on the source of Purujeet-git/Remember-Code, version 0.2.2 · December 2026

## Contents

**Learn**

1. Introduction
2. Why use it (benefits)
3. Installation
4. Quick Start
5. How it works
6. Guides

**Reference**

7. CLI commands
8. MCP tools
9. Client integration
10. Configuration and data
11. Playbook pack format

**Help**

12. Troubleshooting
13. Security and privacy
14. Contributing and testing

## 1. Introduction

**remember-code** is a local-first memory for coding agents, written in Rust. It stores what you have already solved and returns it when a similar task comes up.

It works in two ways:

- **As an MCP server.** Your AI agent (Claude Code, Cursor, Copilot and others) searches and saves memory through tools. No LLM API key is needed for this.
- **As a CLI assistant.** You run `remember-code ask` in a terminal. This needs an LLM provider (Groq, OpenAI, Gemini, Ollama or any OpenAI-compatible API).

It stores two kinds of knowledge:

| Kind | What it holds | Created by |
| --- | --- | --- |
| Playbook | Title, stack tags, summary, template code, gotchas, usage count | `save`, `save_playbook`, `import`, GitHub distill |
| Code chunk | A slice of a source file, titled `[Code] owner/repo: path` | GitHub raw indexing |

## 2. Why use it (benefits)

- **Less context per task.** The agent reads a short proven pattern instead of many files.
- **Consistent code.** Your conventions and past bug fixes come back with each recall.
- **Local memory.** Embeddings run on your machine (all-MiniLM-L6-v2, 384 dimensions) and vectors live in one SQLite file with `sqlite-vec`. No cloud vector database.
- **Works across projects.** One database serves every repository.
- **Team sharing.** Export playbooks to JSON and commit them.
- **One-command setup** for six AI clients.

### Reported benchmarks

These figures come from the project README and were not re-run for this document.

| Measure (4 tasks on the project’s own code) | Without | With | Change |
| --- | --- | --- | --- |
| Live billed tokens | 30,783 | 1,702 | 94.5% fewer |
| Agent API round-trips | 14 | 4 | 71.4% fewer |
| Local recall latency | n/a | about 7 ms | n/a |

> **Note:** These measure *warm memory*, where the pattern was saved earlier. On unfamiliar code your agent still needs to read the source. Your savings will differ.

## 3. Installation

### Requirements

Prebuilt binaries exist for Windows x86\_64, macOS Apple Silicon and Linux x86\_64. Intel Macs have no prebuilt binary. The first run that uses memory downloads the embedding model, so it needs internet access.

### Option A: npm (recommended)

```bash
npm install -g remember-code
remember-code connect
```

> **Pitfall:** Don’t run `npx remember-code connect`. It writes a temporary cache path into your client config, which later stops working.

### Option B: Cargo

```bash
cargo binstall remember-code   # prebuilt binary
# or
cargo install remember-code    # compile from source
remember-code connect
```

### Option C: One-line installers

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/Purujeet-git/Remember-Code/main/scripts/install.ps1 | iex
```

macOS and Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/Purujeet-git/Remember-Code/main/scripts/install.sh | sh
```

Piping a script into a shell runs it immediately. Read it first if you don’t trust the source.

### Option D: From source

Needs a Rust toolchain with edition 2024 support.

```bash
git clone https://github.com/Purujeet-git/Remember-Code.git
cd Remember-Code
cargo install --path .
remember-code connect
```

## 4. Quick Start

### Path 1: Give your AI agent a memory

1. Connect your client: `remember-code connect claude-code` (or `cursor`, `copilot`, and so on).
2. Reload the client. For Claude Code, check with `claude mcp list`.
3. Ask your agent: *“Save a playbook for how we handle errors in Axum handlers.”*
4. Later, ask: *“Recall our Axum error handling and add a new route.”*

### Path 2: Use the terminal assistant

```bash
remember-code config                                   # choose a provider
cd your-project
remember-code ask "Add JWT bearer middleware to Axum"  # answer, then confirm file writes
remember-code save                                     # keep the solution
remember-code list                                     # see what is stored
```

## 5. How it works

```text
Your task
   |
   v
Local embedding  -->  sqlite-vec search  -->  closest playbooks
                                                  |
                         distance < 1.15  --------+--------  otherwise
                          STRONG HIT                         WEAK MATCH / miss
                       reuse the pattern                  solve as usual
                               \                                /
                                `-------->  save or update  <--'
```

- **Distance:** lower means more similar. Below `1.15` counts as a strong hit and raises the playbook’s usage count.
- **What is searched:** for a single saved playbook, the embedding is built from title, stack and summary. Write summaries that describe the problem in the words you would search with. Imported playbooks and code chunks also include the code.
- **CLI versus MCP:** `ask` uses only the single closest match, and only if it is a strong hit. The MCP tool returns up to `top_k` matches, labelled strong or weak.

## 6. Guides

### Write a good playbook

- Keep one pattern per playbook.
- Keep `template_code` to a skeleton (the tool suggests under about 40 lines).
- Tag the stack with commas: `rust, axum, jwt`.
- Record real pitfalls in `gotchas`.
- Never store secrets.

### Learn from your GitHub repositories

```bash
remember-code github                          # pick interactively
remember-code github -r owner/repo            # one repository
remember-code github -r owner/repo --raw      # index source code directly
```

| Mode | What happens | Needs LLM | Best for |
| --- | --- | --- | --- |
| Distilled | An LLM writes 1 to 3 playbooks per repo | Yes (for the writing) | Compact architecture memory |
| Raw | Source files are chunked and embedded | No LLM calls | Strict company or team conventions |

Raw indexing details: chunks of about 1,200 characters with 4 lines of overlap. Files over 100 KB are skipped, as are build folders and binary files. Repositories over 250 files trigger an extra prompt. Re-indexing replaces the old chunks. A GitHub token raises the rate limit and allows private repositories.

> **Note:** The `github` command currently requires an LLM configuration even in raw mode. Choosing Ollama during `config` needs no key.

### Share playbooks with a team

```bash
remember-code export team-playbooks.json --description "Backend conventions"
git add team-playbooks.json && git commit -m "Add playbooks"

# teammate
remember-code import team-playbooks.json
remember-code import team-playbooks.json --overwrite
```

## 7. CLI commands

> **Before you start:** `ask`, `save`, `list`, `forget`, `forget-repo`, `forget-all-code`, `github`, `export` and `import` start the setup wizard if no LLM provider is configured. `config`, `mcp`, `scan`, `connect` and `disconnect` do not.

Run `remember-code --help` or `remember-code <command> --help` for built-in help.

### ask

Answers a coding task using project context and memory.

```bash
remember-code ask <PROMPT> [-f <FILE>]... [--stack <TAGS>] [--repo <NAME>] [--no-scan]
```

| Option | Meaning |
| --- | --- |
| `-f`, `--file` | Send an existing file as context. Repeatable |
| `--stack` | Only recall entries carrying all these tags |
| `--repo` | Only recall entries whose title or stack contains this text |
| `--no-scan` | Don’t send the project tree and manifests |

```bash
remember-code ask "Add rate limiting" --stack "typescript, express"
remember-code ask "Refactor the auth handler" -f src/auth.rs --no-scan
```

If the reply proposes files, you see a CREATE or UPDATE list and a `[y/N]` prompt. Absolute paths and `..` are rejected. Updates **replace the whole file**, so commit your work first.

### save

Turns the last `ask` session into a playbook. If that session had a strong hit, the matched playbook is updated instead.

```bash
remember-code save
```

### scan

Shows the project context that `ask` would send. Uses no LLM tokens.

```bash
remember-code scan
remember-code scan path/to/project
```

Limits: 3 directory levels, 80 entries, 4 manifest files, 2,500 characters each. Home and root directories are not scanned.

### list

Lists playbooks by usage and indexed repositories with chunk counts.

```bash
remember-code list
```

### forget, forget-repo, forget-all-code

```bash
remember-code forget 3                 # one playbook by ID
remember-code forget-repo owner/repo   # one repository's code chunks
remember-code forget-all-code          # every code chunk
```

> **Pitfall:** These delete immediately, with no confirmation. Export first if unsure.

### github

```bash
remember-code github [-u <USER>] [-r <REPO>]... [--raw]
```

| Option | Meaning |
| --- | --- |
| `-u`, `--user` | GitHub username to list from |
| `-r`, `--repo` | Repository to import. Repeatable |
| `--raw` | Index source code without distilling |

### export

```bash
remember-code export [OUTPUT] [--stack <TAGS>] [--description <TEXT>]
```

`OUTPUT` defaults to `playbooks.json`. Code chunks are never exported. An existing file is overwritten.

### import

```bash
remember-code import <INPUT> [--overwrite]
```

Titles are compared ignoring case. Matches are skipped unless `--overwrite` is given, which updates them and keeps your usage count.

### config

Runs the setup wizard.

```bash
remember-code config
```

| Provider | Default model |
| --- | --- |
| Groq (default) | `openai/gpt-oss-120b` |
| OpenAI | `gpt-4o-mini` |
| Google Gemini | `gemini-2.5-flash` |
| Ollama (local) | `qwen2.5-coder:7b` |
| Custom | You enter the URL, model and key |

> **Pitfall:** Re-running `config` rewrites the `.env` file with only the three LLM settings. Saved GitHub settings are removed.

### connect and disconnect

```bash
remember-code connect [CLIENT] [--local] [--all]
remember-code disconnect [CLIENT] [--local] [--all]
```

`CLIENT` is one of `antigravity`, `claude-code`, `copilot` (alias `github-copilot`), `cursor`, `claude`, `windsurf`. With no client, `connect` uses every detected one and `disconnect` checks all.

### mcp

Starts the MCP server over stdio. Your AI client runs this for you.

```bash
remember-code mcp
```

## 8. MCP tools

| Tool | Required | Optional | What it does |
| --- | --- | --- | --- |
| `recall_playbooks` | `query` | `top_k` (1 to 10, default 3), `stack`, `repo` | Semantic search |
| `save_playbook` | `title`, `stack`, `summary`, `template_code` | `gotchas` | Creates a playbook |
| `update_playbook` | `id`, `title`, `stack`, `summary`, `template_code` | `gotchas` | Replaces a playbook’s content |
| `list_playbooks` | none | none | Lists playbooks and repositories |
| `forget_playbook` | `id` | none | Deletes a playbook |
| `forget_github_repo` | `repo` | none | Deletes a repository’s chunks |
| `save_github_config` | `username` | `token` | Stores GitHub settings |
| `list_github_repos` | none | `username` | Lists repositories |
| `inspect_github_repo` | `repo` | none | Returns tree, README, manifests and key files |
| `index_github_repo_code` | `repo` | `confirm`, `max_files` | Indexes all source code |

> **Note:** `update_playbook` needs every field, not only the changed ones. Omitting `gotchas` clears them.

> **Note:** `index_github_repo_code` first returns an estimate. It indexes only when called again with `confirm: true`.

Example arguments:

```json
{ "query": "refresh token rotation", "stack": "typescript, express", "top_k": 3 }
```

### Stack filter aliases

All requested tags must match. Case, dots, hyphens and spaces are ignored. These are treated as equal: `rs`/`rust`, `ts`/`tsx`/`typescript`, `js`/`jsx`/`javascript`, `py`/`python`, `cpp`/`cc`/`c++`, `sh`/`bash`/`shell`, `yml`/`yaml`, `md`/`markdown`, `node`/`nodejs`, `next`/`nextjs`, `react`/`reactjs`.

## 9. Client integration

| Client | Global config | `--local` config | Rules file updated |
| --- | --- | --- | --- |
| Antigravity | `~/.gemini/config/mcp_config.json` | `.agents/mcp_config.json` | `GEMINI.md` |
| Claude Code | `~/.claude.json` | `.mcp.json` | `CLAUDE.md` |
| GitHub Copilot | `~/.copilot/mcp-config.json` | `.mcp.json` | `copilot-instructions.md` |
| Cursor | `~/.cursor/mcp.json` | `.cursor/mcp.json` | none |
| Claude Desktop | OS config folder, `Claude/claude_desktop_config.json` | not supported | none |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` | not supported | none |

Rules are written between `<!-- remember-code:start -->` and `<!-- remember-code:end -->`, so your own text is kept. They tell the agent to recall first, fall back on a miss and offer to save new patterns.

- `--local` writes your machine’s full binary path. Avoid committing it.
- Claude Code and Copilot share `.mcp.json` locally, so disconnecting one removes the entry for both.

### Manual setup

```json
{
  "mcpServers": {
    "remember-code": {
      "command": "remember-code",
      "args": ["mcp"]
    }
  }
}
```

Claude Code can also register it itself:

```bash
claude mcp add --scope user --transport stdio remember-code -- remember-code mcp
```

## 10. Configuration and data

### Environment variables

| Variable | Purpose |
| --- | --- |
| `LLM_BASE_URL` | Root of an OpenAI-compatible API |
| `LLM_API_KEY` | Provider key (`ollama` for Ollama) |
| `LLM_MODEL` | Model name |
| `GITHUB_USERNAME` | Default repository owner |
| `GITHUB_TOKEN` | Private repositories and higher rate limits |
| `REMEMBER_CODE_DB` | Custom database path |

Settings are read from `~/.remember_code/.env`, and a `.env` in the current folder can supply values not already set.

> **Note:** For the MCP server, set `REMEMBER_CODE_DB` in the client’s environment. The server picks the database path before reading `.env`.

### Where data lives

| Data | Location |
| --- | --- |
| Database (Linux) | `~/.config/memory.db` |
| Database (macOS) | `~/Library/Application Support/memory.db` |
| Database (Windows) | `%APPDATA%\memory.db` |
| Settings | `~/.remember_code/.env` |
| Last session | `~/.remember_code/last_session.json` |
| Model cache | `~/.remember_code/fastembed_cache` |

To back up, copy the database file while no client is running, or use `export` for playbooks.

## 11. Playbook pack format

```json
{
  "version": 1,
  "description": "Backend conventions",
  "playbooks": [
    {
      "title": "Axum error type",
      "stack": "rust, axum",
      "summary": "Return consistent JSON errors from Axum handlers.",
      "template_code": "struct AppError(anyhow::Error);",
      "gotchas": ["Don't expose internal error text to clients"]
    }
  ]
}
```

`version` must be `1`. `description` and `gotchas` are optional. Entries with an empty title are skipped.

## 12. Troubleshooting

| Problem | What to try |
| --- | --- |
| Client doesn’t show the server | Reload the client, then check the `command` path in its config |
| Path contains `_npx` | Install globally, then run `connect` again |
| No clients detected | Name one: `remember-code connect cursor` |
| Error with `connect --local` | Name a client that supports local config |
| `Invalid JSON in ...` | Fix the syntax in that client’s config file |
| First recall is slow | The model is downloading or loading |
| Setup wizard appears on `list` | Run `config`; Ollama needs no key |
| Filtered recall finds nothing | Remove `--repo` or `--stack` and try again |
| `No recent session found` | Run `ask` before `save` |
| `LLM API error` | Check key, model and base URL |
| GitHub rate limit | Add a token; partial results are kept |

## 13. Security and privacy

- Memory search and embeddings stay on your machine.
- **Not everything is offline.** `ask` and `save` send your prompt, context and files to your LLM provider. GitHub distilling sends repository contents to it too. In MCP mode, recalled text goes to your agent’s model.
- The scanner skips dotfiles such as `.env`, but sends manifest contents. Check with `scan`.
- API keys and tokens are stored as plain text in `.env`. Use a read-only, narrowly scoped GitHub token.
- Treat imported packs like code from a stranger. Your agent is told to follow recalled playbooks, so review them first.

## 14. Contributing and testing

```bash
cargo test                                   # all tests
cargo test --test mcp_integration            # MCP, scanner and filter tests
cargo test --test api_savings_benchmark benchmark_context_and_roundtrip_savings -- --nocapture
```

The live benchmark needs `BENCH_API_KEY`, `BENCH_BASE_URL` and `BENCH_MODEL`, and may cost money:

```bash
cargo test --test api_savings_benchmark benchmark_live_llm_api_usage -- --ignored --nocapture
```

| Source path | Responsibility |
| --- | --- |
| `src/main.rs`, `src/cli.rs` | Commands and arguments |
| `src/mcp.rs` | MCP server |
| `src/memory/` | Embeddings and vector store |
| `src/agent/` | LLM client, distilling, file writing |
| `src/connect.rs` | Client setup |
| `src/github.rs` | Repository indexing |
| `src/context.rs` | Project scanner |
| `src/pack.rs` | Export and import |

Licensed under MIT. Read `AGENTS.md` and `SKILLS.md` before contributing.
