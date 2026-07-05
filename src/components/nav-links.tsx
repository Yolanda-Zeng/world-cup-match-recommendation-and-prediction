"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Radar, Sparkles, UsersRound } from "lucide-react";

const items = [
  { href: "/", label: "今日", icon: Radar, matches: (path: string) => path === "/" || path.startsWith("/matches/") },
  { href: "/schedule", label: "赛程", icon: CalendarDays, matches: (path: string) => path.startsWith("/schedule") },
  { href: "/teams/can", label: "球队", icon: UsersRound, matches: (path: string) => path.startsWith("/teams/") },
  { href: "/predict", label: "预测", icon: Sparkles, matches: (path: string) => path.startsWith("/predict") || path.startsWith("/model") },
];

export function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  return (
    <nav className={mobile ? "bottom-nav" : "desktop-nav"} aria-label={mobile ? "移动端主导航" : "主导航"}>
      {items.map(({ href, label, icon: Icon, matches }) => (
        <Link className={matches(pathname) ? "active" : ""} href={href} key={href}>
          <Icon size={mobile ? 19 : 15} strokeWidth={2.2} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
