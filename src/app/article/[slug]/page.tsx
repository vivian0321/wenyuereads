import { getAllArticles, getArticle } from "@/lib/articles";
import { notFound } from "next/navigation";
import Link from "next/link";

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return params.then(({ slug }) => {
    const article = getArticle(slug);
    if (!article) return { title: "未找到" };
    return {
      title: `${article.title} — 问阅 WenReads`,
      description: article.coverQuote,
    };
  });
}

function formatFullDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const hasMetrics = Object.values(article.metrics).some((v) => v !== null);

  return (
    <main className="min-h-screen">
      {/* Top bar */}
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

      <div className="max-w-3xl mx-auto px-6 md:px-12 py-10">
        {/* Cover / Header */}
        <header className="mb-12">
          <time className="text-xs text-[var(--color-accent)] block mb-3">
            {formatFullDate(article.date)}
          </time>
          <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-4">
            {article.title}
          </h1>
          <p className="text-lg text-[var(--color-accent)] font-medium">
            {article.coverQuote}
          </p>

          {hasMetrics && (
            <div className="flex items-center gap-4 mt-5 text-sm text-[var(--color-text-secondary)]">
              {article.metrics.views !== null && <span>👁 {article.metrics.views.toLocaleString()}</span>}
              {article.metrics.likes !== null && <span>❤️ {article.metrics.likes.toLocaleString()}</span>}
              {article.metrics.favorites !== null && <span>⭐ {article.metrics.favorites.toLocaleString()}</span>}
              {article.metrics.comments !== null && <span>💬 {article.metrics.comments.toLocaleString()}</span>}
            </div>
          )}

          <div className="flex gap-2 mt-4">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-0.5 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </header>

        {/* Slides */}
        <div className="space-y-10">
          {article.slides.map((slide) => (
            <section key={slide.page} className="group">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xs font-mono text-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-1 rounded">
                  {String(slide.page).padStart(2, "0")}
                </span>
                <h2 className="text-base font-semibold text-[var(--color-text)]">
                  {slide.label}
                </h2>
              </div>
              <div className="pl-9 text-sm leading-[1.9] text-[var(--color-text)] whitespace-pre-line">
                {slide.content}
              </div>
            </section>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-[var(--color-border)] my-12" />

        {/* Quotes */}
        <section className="mb-12">
          <h2 className="text-xs font-semibold text-[var(--color-accent)] uppercase tracking-widest mb-6">
            引用
          </h2>
          <div className="space-y-6">
            {article.quotes.map((q, i) => (
              <blockquote key={i} className="border-l-2 border-[var(--color-accent-dim)] pl-5">
                <p className="text-sm leading-relaxed text-[var(--color-text)] mb-2">
                  {q.text}
                </p>
                <footer className="text-xs text-[var(--color-text-secondary)]">
                  —— {q.author}，{q.title}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* Closing */}
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-6 md:p-8 mb-12">
          <h2 className="text-xs font-semibold text-[var(--color-accent)] uppercase tracking-widest mb-4">
            结语
          </h2>
          <div className="text-sm leading-[1.9] whitespace-pre-line">
            {article.closing}
          </div>
        </section>

        {/* Sources */}
        {article.sources.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-widest mb-3">
              数据来源
            </h2>
            <ul className="text-xs text-[var(--color-text-secondary)] space-y-1">
              {article.sources.map((s, i) => (
                <li key={i}>· {s}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
