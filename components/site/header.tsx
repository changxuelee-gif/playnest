import Link from "next/link";
import { Search, Upload, Shield } from "lucide-react";
import { LogoLockup } from "@/components/site/logo";
import { DesktopNav, MobileTabBar } from "@/components/site/site-nav";
import { getCurrentUser } from "@/lib/auth/session";
import { logoutAction } from "@/lib/actions/auth";
import { buttonClass } from "@/components/ui/button";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-hair bg-night/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[1280px] items-center gap-3 px-4 sm:h-16 sm:gap-5">
          <Link href="/" aria-label="PlayNest 游巢 首页" className="shrink-0">
            <LogoLockup />
          </Link>

          <DesktopNav />

          <form action="/games" role="search" className="ml-auto flex min-w-0 flex-1 justify-end md:max-w-xs">
            <div className="relative w-full max-w-[220px]">
              <label htmlFor="site-search" className="sr-only">
                搜索游戏
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                id="site-search"
                name="q"
                type="search"
                placeholder="搜索游戏 / 标签"
                maxLength={60}
                className="h-9 w-full rounded-full border border-hair bg-panel/80 pr-3 pl-8 text-sm text-ink placeholder:text-muted/80 focus:border-brand focus:outline-none"
              />
            </div>
          </form>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/account/submissions/new"
              className={buttonClass("secondary", "sm", "hidden sm:inline-flex")}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden />
              投稿
            </Link>

            {user ? (
              <details className="group relative">
                <summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-full border border-hair bg-panel px-2.5 text-xs font-medium text-ink">
                  <span
                    aria-hidden
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-brand/70 text-[10px] font-bold text-white"
                  >
                    {user.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden max-w-20 truncate sm:inline">{user.displayName}</span>
                </summary>
                <div className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-hair bg-panel shadow-2xl">
                  <Link
                    href="/account/submissions"
                    className="block px-3.5 py-2.5 text-sm text-muted hover:bg-white/5 hover:text-ink"
                  >
                    我的投稿
                  </Link>
                  {user.role === "admin" ? (
                    <Link
                      href="/admin"
                      className="flex items-center gap-1.5 px-3.5 py-2.5 text-sm text-brand-soft hover:bg-white/5"
                    >
                      <Shield className="h-3.5 w-3.5" aria-hidden />
                      管理后台
                    </Link>
                  ) : null}
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="w-full px-3.5 py-2.5 text-left text-sm text-muted hover:bg-white/5 hover:text-ink"
                    >
                      退出登录
                    </button>
                  </form>
                </div>
              </details>
            ) : (
              <>
                <Link href="/login" className={buttonClass("ghost", "sm", "hidden sm:inline-flex")}>
                  登录
                </Link>
                <Link href="/register" className={buttonClass("primary", "sm")}>
                  注册
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <MobileTabBar />
    </>
  );
}
