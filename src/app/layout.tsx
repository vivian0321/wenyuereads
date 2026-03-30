import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "问阅 WenReads — 深度阅读笔记",
  description: "带着问题阅读，是最高级的节约时间",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
