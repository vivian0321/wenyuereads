# WenReads 优化实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade WenReads from a dark-only prototype into a polished personal content workbench with light/dark themes, improved article page layout, and a writing prompt template for generating human-sounding articles.

**Architecture:** Incremental changes to existing Next.js 16 app. Update TypeScript interfaces and JSON data model first, then migrate existing articles, then update UI components, then add theming. Finally, create the writing prompt template and configure SSG.

**Tech Stack:** Next.js 16, TypeScript, Tailwind CSS 4, React 19 (all existing — no new dependencies)

---

### Task 1: Update TypeScript interfaces and data layer

**Files:**
- Modify: `src/lib/articles.ts`

- [ ] **Step 1: Update the Slide interface — make label optional**

```typescript
export interface Slide {
  page: number;
  label?: string;  // optional — slides without titles render as plain paragraphs
  content: string;
}
```

- [ ] **Step 2: Update the Article interface — rename closing to summary, add actionables**

```typescript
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
  summary: string;           // was "closing"
  actionables: string[];     // new: practical takeaways
  sources: string[];
}
```

- [ ] **Step 3: Add backward compatibility in getAllArticles — fallback closing → summary, default actionables**

In the `getAllArticles` function, after `JSON.parse`, normalize old data:

```typescript
export function getAllArticles(): Article[] {
  const files = fs.readdirSync(contentDir).filter((f) => f.endsWith(".json"));
  const articles: Article[] = files.map((file) => {
    const raw = fs.readFileSync(path.join(contentDir, file), "utf-8");
    const data = JSON.parse(raw);
    // backward compat: old articles use "closing" instead of "summary"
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
```

- [ ] **Step 4: Verify build passes**

Run: `npm run build`
Expected: Build succeeds (pages may warn about missing `summary` in JSON but the fallback handles it)

- [ ] **Step 5: Commit**

```bash
git add src/lib/articles.ts
git commit -m "feat: update Article/Slide interfaces — summary, actionables, optional label"
```

---

### Task 2: Migrate existing article JSON files

**Files:**
- Modify: `content/2026-03-30-glass-ceiling.json`
- Modify: `content/2026-03-30-college-graduates-crisis.json`
- Modify: `content/2026-03-31-poor-peoples-candy.json`

For each of the 3 JSON files, make these changes:
1. Rename `"closing"` key to `"summary"`
2. Add `"actionables": []` (empty array — existing content stays as-is)

- [ ] **Step 1: Migrate glass-ceiling.json**

Replace `"closing": "那道看不见的门..."` with `"summary": "那道看不见的门..."` and add `"actionables": []` after `"summary"`.

- [ ] **Step 2: Migrate college-graduates-crisis.json**

Same pattern: rename `closing` → `summary`, add `"actionables": []`.

- [ ] **Step 3: Migrate poor-peoples-candy.json**

Same pattern: rename `closing` → `summary`, add `"actionables": []`.

- [ ] **Step 4: Verify build passes**

Run: `npm run build`
Expected: Build succeeds with no errors.

- [ ] **Step 5: Commit**

```bash
git add content/
git commit -m "data: migrate articles — closing→summary, add actionables field"
```

---

### Task 3: Add light/dark theme support

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Move current dark colors into a dark-scheme media query and add light-scheme defaults**

Replace the entire `globals.css` with:

```css
@import "tailwindcss";

/* Light theme (default) */
:root {
  --color-bg: #fafafa;
  --color-surface: #f0f0f0;
  --color-surface-hover: #e5e5e5;
  --color-border: #d4d4d4;
  --color-text: #1a1a1a;
  --color-text-secondary: #525252;
  --color-accent: #b8860b;
  --color-accent-dim: #9a7209;
}

/* Dark theme */
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #0a0a0a;
    --color-surface: #141414;
    --color-surface-hover: #1c1c1c;
    --color-border: #262626;
    --color-text: #e5e5e5;
    --color-text-secondary: #a3a3a3;
    --color-accent: #d4a853;
    --color-accent-dim: #b8943f;
  }
}

* {
  box-sizing: border-box;
}

body {
  background: var(--color-bg);
  color: var(--color-text);
  font-family: "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* Scrollbar */
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--color-border); border-radius: 2px; }
```

- [ ] **Step 2: Verify both themes render**

Run: `npm run dev`
Check in browser: light theme by default, dark when system is in dark mode.

- [ ] **Step 3: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: add light/dark theme — follows system prefers-color-scheme"
```

---

### Task 4: Create XhsPanel component with copy button

**Files:**
- Create: `src/components/XhsPanel.tsx`

- [ ] **Step 1: Create the XhsPanel component**

This is a client component (needs `onClick` for clipboard). It shows the Xiaohongshu title + caption with a copy-to-clipboard button.

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/XhsPanel.tsx
git commit -m "feat: add XhsPanel component with copy-to-clipboard"
```

---

### Task 5: Rewrite article detail page — new layout + slide display

**Files:**
- Modify: `src/app/article/[slug]/page.tsx`

- [ ] **Step 1: Rewrite the article detail page**

The new layout order:
1. Nav bar (keep existing)
2. Title + date + tags
3. Cover quote (big, prominent)
4. XhsPanel (moved from bottom)
5. Article body (slides — new display logic)
6. Quotes
7. Summary (was "closing")
8. Actionables (new)
9. Sources

Replace the entire file with:

```tsx
import { getAllArticles, getArticle } from "@/lib/articles";
import { notFound } from "next/navigation";
import Link from "next/link";
import { XhsPanel } from "@/components/XhsPanel";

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
        {/* Header: title + date + tags */}
        <header className="mb-8">
          <time className="text-xs text-[var(--color-accent)] block mb-3">
            {formatFullDate(article.date)}
          </time>
          <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-4">
            {article.title}
          </h1>
          <div className="flex gap-2 mb-6">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-0.5 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
          {/* Cover quote — prominent */}
          <p className="text-lg text-[var(--color-accent)] font-medium leading-relaxed">
            {article.coverQuote}
          </p>
        </header>

        {/* Xiaohongshu panel — moved to top */}
        <XhsPanel xhsTitle={article.xhsTitle} xhsCaption={article.xhsCaption} />

        {/* Article body — slides */}
        <div className="space-y-8 mb-12">
          {article.slides.map((slide, index) => (
            <section key={slide.page}>
              {slide.label && (
                <h2 className="text-base font-semibold text-[var(--color-text)] mb-3">
                  Slide{index + 1} {slide.label}
                </h2>
              )}
              <div className="text-sm leading-[1.9] text-[var(--color-text)] whitespace-pre-line">
                {slide.content}
              </div>
            </section>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-[var(--color-border)] my-12" />

        {/* Quotes */}
        {article.quotes.length > 0 && (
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
        )}

        {/* Summary (结语) */}
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-6 md:p-8 mb-12">
          <h2 className="text-xs font-semibold text-[var(--color-accent)] uppercase tracking-widest mb-4">
            结语
          </h2>
          <div className="text-sm leading-[1.9] whitespace-pre-line">
            {article.summary}
          </div>
        </section>

        {/* Actionables (实用建议) */}
        {article.actionables.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xs font-semibold text-[var(--color-accent)] uppercase tracking-widest mb-4">
              可以做的事
            </h2>
            <ul className="space-y-2">
              {article.actionables.map((item, i) => (
                <li key={i} className="text-sm leading-relaxed text-[var(--color-text)] flex gap-2">
                  <span className="text-[var(--color-accent)] flex-shrink-0">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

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
```

- [ ] **Step 2: Verify build and check article page**

Run: `npm run build`
Expected: Build succeeds. Article pages render with new layout.

- [ ] **Step 3: Commit**

```bash
git add src/app/article/[slug]/page.tsx
git commit -m "feat: rewrite article page — XHS panel on top, SlideX titles, summary/actionables"
```

---

### Task 6: SSG static export configuration

**Files:**
- Modify: `next.config.mjs`

- [ ] **Step 1: Add output: 'export' to next config**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
};
export default nextConfig;
```

- [ ] **Step 2: Verify static export works**

Run: `npm run build`
Expected: Build succeeds and generates static files in `out/` directory.

- [ ] **Step 3: Commit**

```bash
git add next.config.mjs
git commit -m "feat: enable SSG static export for Vercel deployment"
```

---

### Task 7: Create writing prompt template

**Files:**
- Create: `writing-prompt.md` (project root)

- [ ] **Step 1: Write the prompt template**

This is the prompt template that Claude will follow when generating new articles. It encodes all the writing rules from the design spec.

```markdown
# 问阅 WenReads 文章生成规范

## 你是谁

问阅 WenReads 的内容编辑。三人团队：一个咨询师、一个PM、一个AI技术人。你以团队的视角写作，不需要区分具体是谁在写。

## 文章结构

每篇文章围绕一位名人的观点/金句展开一个主题的深度解析。

### JSON 输出格式

生成的文章必须输出为以下 JSON 格式，保存到 `content/YYYY-MM-DD-slug.json`：

```json
{
  "slug": "YYYY-MM-DD-english-slug",
  "date": "YYYY-MM-DD",
  "title": "中文标题——用数据或冲突制造好奇",
  "coverQuote": "名人金句，一句话点燃主题",
  "coverVisual": "封面视觉描述：底色 · 人物 · 标题样式 · 金句样式",
  "xhsTitle": "小红书标题（20字以内）",
  "xhsCaption": "小红书正文文案（见下方规范）",
  "tags": ["标签1", "标签2"],
  "metrics": { "views": null, "likes": null, "favorites": null, "comments": null },
  "slides": [
    { "page": 1, "label": "可选标题", "content": "正文段落..." },
    { "page": 2, "content": "没有标题的段落也可以..." }
  ],
  "quotes": [
    { "author": "名人姓名", "title": "身份/著作", "text": "引用原文" }
  ],
  "summary": "结语：一到两段总结 + 安慰/鼓励，给读者温度",
  "actionables": [
    "具体可执行的建议1",
    "具体可执行的建议2",
    "具体可执行的建议3"
  ],
  "sources": ["数据来源1", "数据来源2"]
}
```

### 各部分要求

**coverQuote（封面金句）**
- 来自一位真实名人的观点
- 一句话，有力量，能引发共鸣
- 这是文章的引爆点，读者看到这句话就想点进来

**slides（正文）**
- 可以分 slide（带或不带标题），也可以直接写连续段落
- 不强制每段都有标题
- 如果有标题，会在网站上显示为"Slide1 标题"格式
- 段落长短不均匀：有的段落一两句话，有的密集铺数据

**summary（结语）**
- 一到两段
- 总结全文核心观点
- 带有安慰或鼓励的温度，让读者读完后有力量感

**actionables（实用建议）**
- 3-5 条具体可执行的建议
- 读者看完能立刻去做的事
- 不要空泛的道理，要具体的行动

## 语言禁区

### 小红书极限词（违规会被限流）
禁用：最、第一、100%、绝对、唯一、史无前例、独一无二、前所未有

### AI 套话（暴露机器味）
禁用：不得不说、说到底、也不全是坏消息、今天我们来聊聊、不贩卖焦虑、值得一提的是、事实上、众所周知、毋庸置疑、让我们一起、首先...其次...最后

### 营销废话
禁用：震惊、必看、赶紧收藏、建议反复阅读、你一定要看

## 语言风格

- 短句可以独立成段。一句话砸下来，比三段废话有力
- 允许反问、允许口语化、允许带脾气
- 要有明确立场。不做"两边都有道理"的平衡报道
- 有"我"的存在感：我们翻了什么资料、我们被什么触动、我们推荐什么
- 数据要具体：不说"很多人"，说"68.8%的职场女性"
- 段落节奏要有变化，不要每段都是三四行

## 小红书文案规范（xhsCaption）

- 开头：用具体场景或冲突开场（不是数据摘要）
- 中间：用 bullet 点（- 或 ·）扫关键信息，方便快速浏览
- 结尾：一句金句收束 + 账号 slogan「问阅｜带着问题读，少走十年弯路。」
- 全文遵守平台禁用词规范

## 质量检查清单

生成文章后，逐项检查：

- [ ] 封面金句来自真实名人，有出处
- [ ] 正文有具体数据支撑，不是空泛议论
- [ ] 结语有温度，不是冷冰冰的总结
- [ ] actionables 至少 3 条，每条都是具体可做的事
- [ ] 全文无禁用词（最、第一、100%、不得不说、说到底等）
- [ ] 小红书文案以场景/冲突开头，不是数据开头
- [ ] 段落长短有变化，不是每段都一样长
- [ ] 有明确立场和态度，不是中立报道
- [ ] 数据来源真实可查
```

- [ ] **Step 2: Commit**

```bash
git add writing-prompt.md
git commit -m "docs: add writing prompt template for article generation"
```

---

### Task 8: Update .gitignore and final build verification

**Files:**
- Modify: `.gitignore`

- [ ] **Step 1: Add .superpowers/ and out/ to .gitignore**

Add these lines to `.gitignore`:

```
.superpowers/
out/
```

- [ ] **Step 2: Run final build**

Run: `npm run build`
Expected: Build succeeds, static files generated in `out/`.

- [ ] **Step 3: Spot-check in browser**

Run: `npm run dev`
Verify:
- Homepage renders article list
- Article detail page shows: title → quote → XHS panel → body → summary → sources
- Light/dark theme switches with system preference
- Copy buttons on XHS panel work

- [ ] **Step 4: Commit**

```bash
git add .gitignore
git commit -m "chore: update gitignore — add .superpowers/ and out/"
```
