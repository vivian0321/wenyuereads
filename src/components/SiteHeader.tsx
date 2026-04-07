import Link from "next/link";

export function SiteHeader({ variant = "home" }: { variant?: "home" | "post" }) {
  if (variant === "post") {
    return (
      <nav className="border-b border-[var(--color-border)] px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
          >
            &larr; 返回
          </Link>
          <span className="text-xs text-[var(--color-text-secondary)]">
            问阅 WenReads
          </span>
        </div>
      </nav>
    );
  }

  return (
    <header className="border-b border-[var(--color-border)] px-6 py-10 md:px-12 md:py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
          问阅 <span className="text-[var(--color-accent)]">WenReads</span>
        </h1>
        <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
          内容工作台 · 卡片管理 · 数据看板
        </p>
      </div>
    </header>
  );
}
