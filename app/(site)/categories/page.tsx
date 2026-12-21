import type { Metadata } from "next";
import Link from "next/link";
import { Gamepad2, ChevronRight } from "lucide-react";
import { getCategoriesWithCount } from "@/lib/games";
import { SITE_NAME } from "@/lib/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "游戏分类",
  description: "按益智、动作、休闲、策略等分类浏览 PlayNest 游巢收录的网页小游戏。",
  alternates: { canonical: "/categories" },
  openGraph: { title: `游戏分类 - ${SITE_NAME}`, images: ["/og-default.png"] },
};

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCount();

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:py-8">
      <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">游戏分类</h1>
      <p className="mt-1.5 text-sm text-muted">
        共 {categories.length} 个分类。分类内容由管理员维护，收录的游戏均经过人工审核。
      </p>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/categories/${category.slug}`}
              className="group flex items-center gap-3 rounded-[16px] border border-hair bg-panel/70 p-4 transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-brand/60"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-lg text-brand-soft">
                {category.icon || <Gamepad2 className="h-5 w-5" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink">{category.name}</span>
                <span className="mt-0.5 block truncate text-[11px] text-muted">
                  {category.description || `${category.gameCount} 款游戏`}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted">
                {category.gameCount}
                <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
