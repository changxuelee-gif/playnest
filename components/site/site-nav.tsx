"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Gamepad2, Trophy, Heart, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

const DESKTOP_LINKS = [
  { href: "/", label: "首页" },
  { href: "/games", label: "游戏库" },
  { href: "/rankings", label: "排行榜" },
  { href: "/favorites", label: "我的收藏" },
];

const MOBILE_LINKS = [
  { href: "/", label: "首页", Icon: Home },
  { href: "/games", label: "游戏库", Icon: Gamepad2 },
  { href: "/rankings", label: "排行", Icon: Trophy },
  { href: "/favorites", label: "收藏", Icon: Heart },
  { href: "/account/submissions/new", label: "投稿", Icon: Upload },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="主导航" className="hidden items-center gap-1 md:flex">
      {DESKTOP_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isActive(pathname, link.href) ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-1.5 text-sm transition-colors duration-150",
            isActive(pathname, link.href)
              ? "bg-white/8 text-ink"
              : "text-muted hover:bg-white/5 hover:text-ink",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="移动端导航"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hair bg-night/95 backdrop-blur md:hidden"
    >
      <ul className="flex items-stretch justify-around px-1 pb-[env(safe-area-inset-bottom)]">
        {MOBILE_LINKS.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 py-2 text-[11px]",
                  active ? "text-brand-soft" : "text-muted",
                )}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
