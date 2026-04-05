import fs from "fs";
import path from "path";

export interface ArticleMetrics {
  views: number | null;
  likes: number | null;
  favorites: number | null;
  comments: number | null;
}

export interface Slide {
  page: number;
  label?: string;
  content: string;
}

export interface Quote {
  author: string;
  title: string;
  text: string;
}

export interface Article {
  slug: string;
  date: string;
  title: string;
  coverQuote: string;
  coverVisual: string;
  xhsTitle: string;
  xhsCaption: string;
  tags: string[];
  metrics: ArticleMetrics;
  slides: Slide[];
  quotes: Quote[];
  summary: string;
  actionables: string[];
  sources: string[];
}

const contentDir = path.join(process.cwd(), "content");

export function getAllArticles(): Article[] {
  const files = fs.readdirSync(contentDir).filter((f) => f.endsWith(".json"));
  const articles: Article[] = files.map((file) => {
    const raw = fs.readFileSync(path.join(contentDir, file), "utf-8");
    const data = JSON.parse(raw);
    if (data.closing && !data.summary) {
      data.summary = data.closing;
    }
    if (!data.actionables) {
      data.actionables = [];
    }
    return data as Article;
  });
  return articles.sort((a, b) => b.date.localeCompare(a.date));
}

export function getArticle(slug: string): Article | undefined {
  const articles = getAllArticles();
  return articles.find((a) => a.slug === slug);
}
