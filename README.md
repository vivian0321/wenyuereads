# 问阅 WenReads

在噪音里找信号，读值得读的东西。

问阅是一个小红书深度阅读笔记账号的内容工作台。核心流程：选话题 → AI 推荐英文文章 → 选段翻译 → 共创小红书图文卡片。

## 技术栈

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS 4
- 纯静态导出（SSG），无数据库

## 项目结构

```
wenyuereads/
├── content/          # 帖子数据（每条一个 JSON 文件）
├── docs/
│   └── writing-prompt.md   # 创作流程规范
├── src/
│   ├── app/
│   │   ├── page.tsx              # 首页 — 帖子管理列表
│   │   └── post/[id]/            # 帖子详情 — 卡片预览 + 文案复制
│   ├── components/
│   │   ├── SiteHeader.tsx        # 站点头部/导航
│   │   ├── PostCard.tsx          # 帖子卡片
│   │   ├── CardPreview.tsx       # 内容卡片预览
│   │   ├── TagBadge.tsx          # 标签徽章
│   │   └── XhsPanel.tsx          # 小红书文案面板
│   └── lib/
│       └── posts.ts              # 数据层 — 读取/排序/筛选 JSON
├── package.json
├── next.config.mjs
├── tsconfig.json
└── postcss.config.js
```

## 使用方法

```bash
npm install
npm run dev       # 本地开发
npm run build     # 构建静态站点
```

## 创作流程

详见 `docs/writing-prompt.md`。简要流程：

1. 给 AI 一个话题方向 → AI 推荐 3-5 篇英文文章
2. 选一篇 → AI 抓取/你贴原文 → AI 推荐适合做卡片的段落
3. 你口述感想 → AI 润色 + 整合 → 生成 JSON 到 `content/`
4. 在帖子详情页预览卡片，用小红书面板复制文案发布
