import { getAllPosts, getPost } from "@/lib/posts";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { TagBadge } from "@/components/TagBadge";
import { CardPreview } from "@/components/CardPreview";
import { XhsPanel } from "@/components/XhsPanel";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return params.then(({ id }) => {
    const post = getPost(id);
    if (!post) return { title: "未找到" };
    return {
      title: `${post.cover.title} — 问阅 WenReads`,
      description: post.cover.subtitle || post.intro.slice(0, 100),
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

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = getPost(id);
  if (!post) notFound();

  return (
    <main className="min-h-screen">
      <SiteHeader variant="post" />

      <div className="max-w-3xl mx-auto px-6 md:px-12 py-10">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <time className="text-xs text-[var(--color-accent)]">
              {formatFullDate(post.date)}
            </time>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                post.status === "published"
                  ? "bg-green-500/15 text-green-600 dark:text-green-400"
                  : "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400"
              }`}
            >
              {post.status === "published" ? "已发布" : "草稿"}
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-2">
            {post.cover.title}
          </h1>
          {post.cover.subtitle && (
            <p className="text-lg text-[var(--color-accent)] font-medium leading-relaxed mb-4">
              {post.cover.subtitle}
            </p>
          )}

          <div className="flex items-center gap-2 mb-6">
            {post.tags.map((tag) => (
              <TagBadge key={tag} tag={tag} />
            ))}
          </div>

          {/* Source info */}
          <div className="text-xs text-[var(--color-text-secondary)] flex items-center gap-2">
            <span>来源：{post.source.author}</span>
            <span className="text-[var(--color-border)]">·</span>
            <span>{post.source.platform}</span>
          </div>
        </header>

        {/* Intro — 我的感想 */}
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-6 md:p-8 mb-10">
          <h2 className="text-xs font-semibold text-[var(--color-accent)] uppercase tracking-widest mb-4">
            我的感想
          </h2>
          <div className="text-sm leading-[1.9] whitespace-pre-line">
            {post.intro}
          </div>
        </section>

        {/* Cards preview */}
        <section className="mb-10">
          <h2 className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-widest mb-4">
            卡片内容 ({post.cards.length} 张)
          </h2>
          <div className="space-y-4">
            {post.cards.map((card, i) => (
              <CardPreview key={i} card={card} index={i} />
            ))}
          </div>
        </section>

        <div className="border-t border-[var(--color-border)] my-10" />

        {/* Xiaohongshu caption */}
        <XhsPanel xhsTitle={post.cover.title} xhsCaption={post.caption} />
      </div>
    </main>
  );
}
