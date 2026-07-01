import type { Metadata } from "next";

import { BottomNav } from "@/components/bottom-nav";
import { SiteHeader } from "@/components/site-header";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "值得90′ · 世界杯观赛雷达",
    template: "%s · 值得90′",
  },
  description: "告诉你今晚哪场世界杯最值得看，以及谁更可能获胜。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="site-shell">
          <SiteHeader />
          {children}
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
