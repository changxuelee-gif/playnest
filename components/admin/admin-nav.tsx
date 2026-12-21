"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Gamepad2,
  Users,
  MessageSquare,
  Flag,
  FolderTree,
  Sparkles,
  BarChart3,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "数据概览", Icon: LayoutDashboard },
  { href: "/admin/games", label: "游戏审核", Icon: Gamepad2 },
  { href: "/admin/users", label: "用户管理", Icon: Users },
  { href: "/admin/comments", label: "评论管理", Icon: MessageSquare },
  { href: "/admin/reports", label: "举报处理", Icon: Flag },
  { href: "/admin/categories", label: "分类管理", Icon: FolderTree },
  { href: "/admin/featured", label: "推荐位", Icon: Sparkles },
  { href: "/admin/analytics", label: "统计分析", Icon: BarChart3 },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="后台导航" className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-0.5">
      {LINKS.map(({ href, label, Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-[10px] px-3 py-2 text-xs whitespace-nowrap transition-colors duration-150",
              active
                ? "bg-brand/20 text-white"
                : "text-muted hover:bg-white/5 hover:text-ink",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {label}
          </Link>
        );
      })}
      <Link
        href="/"
        className="mt-1 flex shrink-0 items-center gap-2 rounded-[10px] px-3 py-2 text-xs whitespace-nowrap text-muted hover:bg-white/5 hover:text-ink lg:mt-3 lg:border-t lg:border-hair lg:pt-3"
      >
        <Home className="h-4 w-4" aria-hidden />
        返回前台
      </Link>
    </nav>
  );
}
