import { getAllPosts } from "@/lib/posts";
import { SiteHeader } from "@/components/SiteHeader";
import { PostCard } from "@/components/PostCard";

export default function Home() {
  const posts = getAllPosts();
  const published = posts.filter((p) => p.status === "published");
  const drafts = posts.filter((p) => p.status === "draft");

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <section className="max-w-3xl mx-auto px-6 md:px-12 py-10">
        {posts.length === 0 && (
          <p className="text-[var(--color-text-secondary)]">还没有内容，开始创作吧。</p>
        )}

        {drafts.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-widest mb-4">
              草稿 ({drafts.length})
            </h2>
            <div className="space-y-4">
              {drafts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}

        {published.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-widest mb-4">
              已发布 ({published.length})
            </h2>
            <div className="space-y-4">
              {published.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
