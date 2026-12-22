"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { CopyButton } from "./CopyButton";
import { ScrambleText } from "./ScrambleText";

const INDEX_LINKS = [
  { label: "problem", href: "#problem" },
  { label: "shift", href: "#shift" },
  { label: "commands", href: "#commands" },
  { label: "setup", href: "#setup" },
  { label: "benchmarks", href: "#benchmarks" },
  { label: "pricing", href: "#pricing" },
];

export function Footer() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <footer
      id="footer"
      className="border-t border-[var(--line)] bg-[var(--bg)] px-4 md:px-6 pt-[clamp(44px,6.5vw,84px)] pb-8"
    >
      {/* Top split echoing video frame_08: quote left, subtle docs link center, giant ruled index right */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-8 items-start">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <blockquote className="m-0 text-[15px] md:text-[16px] leading-[1.5] text-[var(--ink)] max-w-[38ch]">
            {site.quote.text}
          </blockquote>
          <p className="mono text-[12px] text-[var(--muted)]">
            — {site.quote.author} · {site.quote.role}
          </p>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-2 lg:items-center">
          <Link
            href="/docs"
            className="mono inline-flex items-center justify-center min-h-[44px] px-4 border border-[var(--line)] rounded-[2px] text-[13px] text-[var(--ink)] hover:border-[var(--signal)] hover:text-[var(--signal)] transition-colors"
          >
            <ScrambleText text="[ docs ]" durationMs={520} />
          </Link>
          <Link
            href="/use-cases"
            className="mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 py-1"
          >
            use cases
          </Link>
          <Link
            href="/compare"
            className="mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 py-1"
          >
            compare
          </Link>
        </div>

        <nav aria-label="Footer index" className="lg:col-span-6 flex flex-col">
          {INDEX_LINKS.map((item) => (
            <a
              key={item.href}
              href={isHome ? item.href : `/${item.href}`}
              className="group border-b border-[var(--line)] py-1.5 md:py-2 text-[var(--ink)] hover:text-[var(--signal)] transition-colors tracking-[-0.03em] leading-[1.05] font-normal"
              style={{ fontSize: "clamp(32px, 5vw, 68px)" }}
            >
              <ScrambleText text={item.label} durationMs={640} />
            </a>
          ))}
        </nav>
      </div>

      {/* Middle contact & package row echoing video frame_09 */}
      <div className="mt-16 md:mt-24 grid grid-cols-1 md:grid-cols-12 gap-y-8 md:gap-x-8 items-end">
        <div className="md:col-span-4 flex flex-col gap-1.5">
          {site.footer.social.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[14px] text-[var(--ink)] underline underline-offset-4 hover:text-[var(--signal)] w-fit py-0.5"
            >
              <ScrambleText text={item.label} durationMs={540} />
            </a>
          ))}
        </div>

        <div className="md:col-span-8 flex flex-col items-start md:items-end gap-2">
          <div className="flex items-center gap-3">
            <code className="mono text-[14px] text-[var(--ink)] underline underline-offset-4">
              {site.footer.email}
            </code>
            <CopyButton value={site.footer.email} label="copy" />
          </div>
          <span className="mono text-[11px] text-[var(--muted)]">
            {site.footer.emailNote}
          </span>
        </div>
      </div>

      {/* Bottom geometric block motif + legal row matching frame_09 */}
      <div className="mt-10 pt-6 border-t border-[var(--line)] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div
          aria-hidden="true"
          className="grid grid-cols-6 gap-x-2 gap-y-1.5 w-full max-w-[360px]"
        >
          <span className="h-[10px] col-span-2 bg-[var(--ink)]" />
          <span className="h-[10px] col-span-1 bg-[var(--ink)]" />
          <span className="h-[10px] col-span-2 bg-[var(--ink)]" />
          <span className="h-[10px] col-span-1 bg-[var(--ink)]" />
          <span className="h-[10px] col-span-1 bg-[var(--ink)]" />
          <span className="h-[10px] col-span-3 bg-[var(--ink)]" />
          <span className="h-[10px] col-span-2 bg-[var(--ink)]" />
          <span className="h-[10px] col-span-2 bg-[var(--ink)]" />
          <span className="h-[10px] col-span-2 bg-[var(--ink)]" />
          <span className="h-[10px] col-span-2 bg-[var(--ink)]" />
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mono text-[12px] text-[var(--muted)]">
          <a href={site.footer.termsHref} className="hover:text-[var(--ink)]">
            terms (TODO)
          </a>
          <a href={site.footer.privacyHref} className="hover:text-[var(--ink)]">
            privacy (TODO)
          </a>
          <span>
            © 2026 {site.name} · {site.license}
          </span>
        </div>
      </div>
    </footer>
  );
}
