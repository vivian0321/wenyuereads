import { getAllArticles } from "@/lib/articles";
import Link from "next/link";

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  const month = d.toLocaleString("zh-CN", { month: "long" });
  const day = d.getDate();
  const weekday = d.toLocaleString("zh-CN", { weekday: "short" });
  return { month, day, weekday, year: d.getFullYear() };
}

function MetricBadge({ label, value }: { label: string; value: number | null }) {
  if (value === null) return null;
  return (
    <span className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1">
      <span>{label}</span>
      <span className="text-[var(--color-text)]">{value.toLocaleString()}</span>
    </span>
  );
}

export default function Home() {
  const articles = getAllArticles();

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-[var(--color-border)] px-6 py-10 md:px-12 md:py-16">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">
            问阅 <span className="text-[var(--color-accent)]">WenReads</span>
          </h1>
          <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed mb-1">
            一个咨询师、一个PM和一个AI技术人的私藏书架
          </p>
          <p className="text-[var(--color-text-secondary)] text-xs leading-relaxed">
            带着问题阅读，是最高级的节约时间 · 不做书呆子，只做解决问题的深度阅读者
          </p>
        </div>
      </header>

      {/* Article list */}
      <section className="max-w-3xl mx-auto px-6 md:px-12 py-10">
        {articles.length === 0 && (
          <p className="text-[var(--color-text-secondary)]">还没有文章，即将上线。</p>
        )}

        <div className="space-y-6">
          {articles.map((article) => {
            const { month, day, weekday } = formatDate(article.date);
            const hasMetrics = Object.values(article.metrics).some((v) => v !== null);

            return (
              <Link
                key={article.slug}
                href={`/article/${article.slug}`}
                className="block group"
              >
                <article className="border border-[var(--color-border)] rounded-lg p-5 md:p-6 transition-colors hover:border-[var(--color-accent-dim)] hover:bg-[var(--color-surface)]">
                  <div className="flex gap-4 md:gap-6">
                    {/* Date column */}
                    <div className="flex-shrink-0 w-14 text-center pt-0.5">
                      <div className="text-2xl font-bold text-[var(--color-accent)]">{day}</div>
                      <div className="text-xs text-[var(--color-text-secondary)]">{month}</div>
                      <div className="text-xs text-[var(--color-text-secondary)]">{weekday}</div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h2 className="text-base md:text-lg font-semibold leading-snug mb-2 group-hover:text-[var(--color-accent)] transition-colors">
                        {article.title}
                      </h2>
                      <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed mb-3">
                        {article.coverQuote}
                      </p>

                      <div className="flex items-center gap-3 flex-wrap">
                        {article.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2 py-0.5 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)]"
                          >
                            {tag}
                          </span>
                        ))}

                        {hasMetrics && (
                          <div className="flex items-center gap-3 ml-auto">
                            <MetricBadge label="👁" value={article.metrics.views} />
                            <MetricBadge label="❤️" value={article.metrics.likes} />
                            <MetricBadge label="⭐" value={article.metrics.favorites} />
                            <MetricBadge label="💬" value={article.metrics.comments} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
