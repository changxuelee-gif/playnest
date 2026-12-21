import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { GameGrid } from "@/components/game/game-card";
import { Pagination } from "@/components/ui/pagination";
import { getCategoriesWithCount, listApprovedGames } from "@/lib/games";
import { SITE_NAME } from "@/lib/config";
import { SORT_OPTIONS } from "@/lib/labels";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  category?: string;
  sort?: string;
  page?: string;
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasQuery = Boolean(params.q);
  return {
    title: params.q ? `搜索「${params.q}」的结果` : "网页小游戏库",
    description: "按分类、热度与评分浏览全部已审核上架的网页小游戏，无需下载即可在线游玩。",
    alternates: { canonical: "/games" },
    robots: hasQuery ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { title: `网页小游戏库 - ${SITE_NAME}`, images: ["/og-default.png"] },
  };
}

function buildHref(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) search.set(key, value);
  });
  const qs = search.toString();
  return qs ? `/games?${qs}` : "/games";
}

export default async function GamesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Number(params.page || "1") || 1;
  const sort = (params.sort as "latest" | "popular" | "rating") || "latest";
  const q = (params.q || "").slice(0, 60);

  const [result, categories] = await Promise.all([
    listApprovedGames({ page, q, category: params.category, sort }),
    getCategoriesWithCount(),
  ]);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:py-8">
      <header className="mb-5">
        <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">游戏库</h1>
        <p className="mt-1.5 text-sm text-muted">
          共收录 <strong className="text-ink">{result.total}</strong> 款已审核网页小游戏
          {params.category ? (
            <>
              ，分类：
              <strong className="text-ink">
                {categories.find((c) => c.slug === params.category)?.name ?? params.category}
              </strong>
            </>
          ) : null}
          {q ? (
            <>
              ，关键词：<strong className="text-ink">{q}</strong>
            </>
          ) : null}
        </p>
      </header>

      <form action="/games" role="search" className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <label htmlFor="games-q" className="sr-only">
            搜索游戏
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            id="games-q"
            name="q"
            defaultValue={q}
            type="search"
            maxLength={60}
            placeholder="输入游戏名、标签或开发者"
            className="h-10 w-full rounded-[10px] border border-hair bg-panel pr-3 pl-9 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
          />
        </div>
        {params.category ? <input type="hidden" name="category" value={params.category} /> : null}
        {sort !== "latest" ? <input type="hidden" name="sort" value={sort} /> : null}
        <button
          type="submit"
          className="h-10 shrink-0 rounded-[10px] bg-brand px-4 text-sm font-medium text-white hover:bg-brand-soft"
        >
          搜索
        </button>
      </form>

      <div className="mb-5 flex flex-col gap-3">
        <nav aria-label="按分类筛选" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <Link
            href={buildHref({ q, sort: sort === "latest" ? undefined : sort })}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs",
              !params.category
                ? "border-brand/60 bg-brand/20 text-white"
                : "border-hair bg-panel text-muted hover:text-ink",
            )}
          >
            全部分类
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={buildHref({
                q,
                sort: sort === "latest" ? undefined : sort,
                category: category.slug,
              })}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs",
                params.category === category.slug
                  ? "border-brand/60 bg-brand/20 text-white"
                  : "border-hair bg-panel text-muted hover:text-ink",
              )}
            >
              {category.icon ? <span className="mr-1">{category.icon}</span> : null}
              {category.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 text-xs">
          <SlidersHorizontal className="h-3.5 w-3.5 text-muted" aria-hidden />
          <span className="text-muted">排序：</span>
          {SORT_OPTIONS.map((option) => (
            <Link
              key={option.value}
              href={buildHref({
                q,
                category: params.category,
                sort: option.value === "latest" ? undefined : option.value,
              })}
              aria-current={sort === option.value ? "true" : undefined}
              className={cn(
                "rounded-md px-2 py-1",
                sort === option.value ? "bg-white/10 text-ink" : "text-muted hover:text-ink",
              )}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>

      {result.items.length > 0 ? (
        <>
          <GameGrid games={result.items} />
          <Pagination
            page={result.page}
            pages={result.pages}
            buildHref={(nextPage) =>
              buildHref({
                q,
                category: params.category,
                sort: sort === "latest" ? undefined : sort,
                page: nextPage > 1 ? String(nextPage) : undefined,
              })
            }
          />
        </>
      ) : (
        <div className="card-surface flex flex-col items-center gap-3 px-6 py-16 text-center">
          <p className="text-sm font-medium text-ink">没有找到匹配的游戏</p>
          <p className="max-w-md text-xs text-muted">
            试试更换关键词或分类。如果你的游戏还未被收录，可以
            <Link href="/account/submissions/new" className="mx-1 text-aqua hover:underline">
              提交投稿
            </Link>
            。
          </p>
          <Link
            href="/games"
            className="mt-1 rounded-[10px] border border-hair px-4 py-2 text-xs text-ink hover:border-brand"
          >
            清空筛选条件
          </Link>
        </div>
      )}
    </div>
  );
}
