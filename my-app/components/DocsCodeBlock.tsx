"use client";

import { CopyButton } from "./CopyButton";

export function DocsCodeBlock({
  code,
  lang = "bash",
}: {
  code: string;
  lang?: string;
}) {
  return (
    <div className="my-4 border border-[var(--line)] rounded-[2px] bg-[var(--surface)] overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-[var(--line)] bg-[var(--bg)]">
        <span className="mono text-[11px] text-[var(--muted)]">{lang}</span>
        <CopyButton value={code} label="copy" />
      </div>
      <pre className="p-4 overflow-x-auto m-0">
        <code className="mono text-[13px] leading-[1.6] text-[var(--ink)] whitespace-pre">
          {code}
        </code>
      </pre>
    </div>
  );
}
