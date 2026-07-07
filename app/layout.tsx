import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lumina · AI 知识库",
  description: "架在 Obsidian vault 之上的阅读与 AI 层",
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
