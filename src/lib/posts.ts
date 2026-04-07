import fs from "fs";
import path from "path";

export interface PostSource {
  url: string;
  title: string;
  author: string;
  platform: string; // "blog" | "twitter" | "hbr" | "nytimes" | "theatlantic" | etc.
}

export interface Card {
  content: string;
  label?: string;
}

export interface PostMetrics {
  views: number | null;
  likes: number | null;
  favorites: number | null;
  comments: number | null;
}

export interface Post {
  id: string;
  date: string;
  status: "draft" | "published";
  source: PostSource;
  cover: {
    title: string;
    subtitle?: string;
  };
  intro: string;
  cards: Card[];
  caption: string;
  tags: string[];
  metrics: PostMetrics;
}

const contentDir = path.join(process.cwd(), "content");

export function getAllPosts(): Post[] {
  const files = fs.readdirSync(contentDir).filter((f) => f.endsWith(".json"));
  const posts: Post[] = files.map((file) => {
    const raw = fs.readFileSync(path.join(contentDir, file), "utf-8");
    return JSON.parse(raw) as Post;
  });
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(id: string): Post | undefined {
  return getAllPosts().find((p) => p.id === id);
}

export function getPostsByStatus(status: "draft" | "published"): Post[] {
  return getAllPosts().filter((p) => p.status === status);
}
