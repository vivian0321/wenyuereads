import Link from "next/link";
import type { Post } from "@/lib/posts";
import { TagBadge } from "./TagBadge";

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  const month = d.toLocaleString("zh-CN", { month: "long" });
  const day = d.getDate();
  const weekday = d.toLocaleString("zh-CN", { weekday: "short" });
  return { month, day, weekday };
}

export function PostCard({ post }: { post: Post }) {
  const { month, day, weekday } = formatDate(post.date);

  return (
    <Link href={`/post/${post.id}`} className="block group">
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
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-base md:text-lg font-semibold leading-snug group-hover:text-[var(--color-accent)] transition-colors">
                {post.cover.title}
              </h2>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0 ${
                  post.status === "published"
                    ? "bg-green-500/15 text-green-600 dark:text-green-400"
                    : "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400"
                }`}
              >
                {post.status === "published" ? "已发布" : "草稿"}
              </span>
            </div>

            {post.cover.subtitle && (
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed mb-3">
                {post.cover.subtitle}
              </p>
            )}

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-[var(--color-text-secondary)]">
                {post.cards.length} 张卡片
              </span>
              <span className="text-[var(--color-border)]">·</span>
              <span className="text-xs text-[var(--color-text-secondary)]">
                {post.source.author || post.source.platform}
              </span>
              {post.tags.map((tag) => (
                <TagBadge key={tag} tag={tag} />
              ))}
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
