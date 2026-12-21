import type { Metadata } from "next";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { CoverArt } from "@/components/game/cover-art";
import { getRankings, type RankPeriod } from "@/lib/games";
import { SITE_NAME } from "@/lib/config";
import { cn, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Search = { period?: string };

const PERIODS: Array<{ value: RankPeriod; label: string; hint: string }> = [
  { value: "day", label: "日榜", hint: "近 24 小时游玩" },
  { value: "week", label: "周榜", hint: "近 7 天游玩" },
  { value: "all", label: "总榜", hint: "累计游玩次数" },
];

export const metadata: Metadata = {
  title: "排行榜",
  description: "PlayNest 游巢日榜、周榜与总榜，按真实游玩次数排序的网页小游戏热度榜。",
  alternates: { canonical: "/rankings" },
  openGraph: { title: `排行榜 - ${SITE_NAME}`, images: ["/og-default.png"] },
};

export default async function RankingsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const { period: rawPeriod } = await searchParams;
  const period: RankPeriod = rawPeriod === "day" || rawPeriod === "all" ? rawPeriod : "week";
  const rows = await getRankings(period, 20);
  const active = PERIODS.find((item) => item.value === period) ?? PERIODS[1];

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:py-8">
      <header>
        <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">排行榜</h1>
        <p className="mt-1.5 text-sm text-muted">
          按真实游玩次数统计，同一访客同一天只计一次，杜绝刷新刷量。当前：{active.hint}。
        </p>
      </header>

      <nav aria-label="榜单周期" className="mt-4 flex gap-2">
        {PERIODS.map((item) => (
          <Link
            key={item.value}
            href={item.value === "week" ? "/rankings" : `/rankings?period=${item.value}`}
            aria-current={period === item.value ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs",
              period === item.value
                ? "border-brand/60 bg-brand/20 text-white"
                : "border-hair bg-panel text-muted hover:text-ink",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {rows.length > 0 ? (
        <ol className="mt-5 space-y-2">
          {rows.map((game) => (
            <li key={game.id}>
              <Link
                href={`/games/${game.slug}`}
                className="group flex items-center gap-3 rounded-[16px] border border-hair bg-panel/70 p-3 transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-brand/60 sm:gap-4 sm:p-4"
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black",
                    game.rank === 1
                      ? "bg-warn/20 text-warn"
                      : game.rank === 2
                        ? "bg-white/15 text-ink"
                        : game.rank === 3
                          ? "bg-danger/15 text-danger"
                          : "bg-white/5 text-muted",
                  )}
                >
                  {game.rank}
                </span>
                <span className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-white/5 sm:h-14 sm:w-24">
                  <CoverArt title={game.title} coverUrl={game.coverUrl} sizes="96px" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{game.title}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                    <span>{game.categoryName}</span>
                    <span aria-hidden>·</span>
                    <span>
                      {period === "all" ? "累计" : "周期内"} {formatNumber(game.periodPlays)} 次游玩
                    </span>
                    {game.ratingCount > 0 ? (
                      <>
                        <span aria-hidden>·</span>
                        <span>★ {game.ratingAvg.toFixed(1)}</span>
                      </>
                    ) : null}
                  </span>
                </span>
                <Trophy className="hidden h-4 w-4 shrink-0 text-muted group-hover:text-brand-soft sm:block" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <div className="card-surface mt-5 flex flex-col items-center gap-2 px-6 py-16 text-center">
          <p className="text-sm text-ink">该周期暂无游玩数据</p>
          <p className="text-xs text-muted">榜单需要真实游玩记录，去玩几款游戏后回来看看。</p>
          <Link href="/games" className="mt-1 text-xs text-aqua hover:underline">
            浏览游戏库
          </Link>
        </div>
      )}
    </div>
  );
}
