# remember-code-website

Marketing and documentation website for **[remember-code](https://github.com/Purujeet-git/Remember-Code)** — a local-first procedural memory engine, CLI coding assistant, and Model Context Protocol (MCP) server written in Rust.

## What remember-code is

`remember-code` stores distilled engineering **Playbooks** (reusable patterns, template code, and gotchas) and indexed GitHub repository code in a local `sqlite-vec` vector database powered by local ONNX embeddings (`fastembed`). Instead of letting AI coding agents re-read entire folders on every prompt, `remember-code` recalls proven patterns locally in **~7.0 ms** with **0 external embedding API calls** — cutting live billed LLM tokens by **94.5%** (`30,783 → 1,702` across 4 real tasks on its own Rust codebase).

## Website Highlights

- **Single-canvas scanline banner (`<ScanlineBanner />`):** Pure Canvas 2D wordmark (`30` stacked scanline rows, anisotropic box-blur halo, horizontal slits, smooth marquee, and `15 Hz` `#7B93FF` pointer glitch disturbance).
- **Editorial scroll choreography:** Scroll-linked horizontal navbar ticker, GSAP brick-morph fullscreen menu, 4×4 staggered louver transitions, sticky `⑥ → ①` command staircase, `01–03` clipped vertical ScrollTrigger setup box, and before/after glitch-scramble comparison rows.
- **CLI & MCP deep dive:** Interactive simulated terminal captures, filterable reference of all 14 CLI commands, all 7 MCP stdio tools, all 6 auto-connected MCP clients, and the Rust module layout.
- **Verified benchmarks & cost estimator:** Live billed API (`gemini-3.5-flash-lite`) and offline context/round-trip/latency tables from `tests/api_savings_benchmark.rs`, plus an interactive monthly API cost estimator.
- **Light & dark mode + reduced-motion support:** Custom inverted SVG circular cursor, theme persistence, and full `prefers-reduced-motion` fallbacks.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4 + CSS custom property tokens (`Instrument Sans` & `IBM Plex Mono`)
- **Motion:** GSAP (`ScrollTrigger`) + custom Canvas 2D

## Project Structure

```text
DESIGN.md                 # Visual & layout specification
SKILLS.md                 # Landing page build checklist
my-app/
├── app/
│   ├── page.tsx          # Main landing page
│   ├── docs/page.tsx     # Documentation starter route (/docs)
│   ├── scanline/page.tsx # Interactive <ScanlineBanner /> demo (/scanline)
│   ├── globals.css       # Design tokens (light, dark, accent bands)
│   └── layout.tsx        # Fonts, theme init, custom cursor
├── components/           # Section & animation components
└── content/site.ts       # Centralized copy, commands, tools & benchmarks
```

## Local Development

```bash
cd my-app
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build & Lint

```bash
cd my-app
npm run lint
npm run build
```

## Related

- Core Rust CLI & MCP Server: [Purujeet-git/Remember-Code](https://github.com/Purujeet-git/Remember-Code)
- npm package: [`remember-code`](https://www.npmjs.com/package/remember-code)
- crates.io: [`remember-code`](https://crates.io/crates/remember-code)

## License

MIT
