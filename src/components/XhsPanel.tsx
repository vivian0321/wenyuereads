"use client";

import { useState } from "react";

export function XhsPanel({ xhsTitle, xhsCaption }: { xhsTitle: string; xhsCaption: string }) {
  const [copied, setCopied] = useState<"title" | "caption" | null>(null);

  async function copyText(text: string, field: "title" | "caption") {
    await navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <section className="border border-[var(--color-border)] rounded-lg p-6 md:p-8 mb-10">
      <h2 className="text-xs font-semibold text-[var(--color-accent)] uppercase tracking-widest mb-4">
        小红书发布素材
      </h2>
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-[var(--color-text-secondary)]">
            标题（{xhsTitle.length}字）
          </span>
          <button
            onClick={() => copyText(xhsTitle, "title")}
            className="text-xs text-[var(--color-accent)] hover:underline"
          >
            {copied === "title" ? "已复制" : "复制标题"}
          </button>
        </div>
        <p className="text-base font-semibold text-[var(--color-text)]">{xhsTitle}</p>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-[var(--color-text-secondary)]">正文文案</span>
          <button
            onClick={() => copyText(xhsCaption, "caption")}
            className="text-xs text-[var(--color-accent)] hover:underline"
          >
            {copied === "caption" ? "已复制" : "复制文案"}
          </button>
        </div>
        <div className="text-sm leading-[1.9] text-[var(--color-text)] whitespace-pre-line bg-[var(--color-surface)] rounded p-4">
          {xhsCaption}
        </div>
      </div>
    </section>
  );
}
