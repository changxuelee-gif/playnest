import Link from "next/link";
import { getOverview, getSourceDomains, getTopGamesByPlays, getTrend } from "@/lib/analytics";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const [overview, trend7, trend30, topGames, domains] = await Promise.all([
    getOverview(),
    getTrend(7),
    getTrend(30),
    getTopGamesByPlays(10),
    getSourceDomains(8),
  ]);

  const max7 = Math.max(1, ...trend7.map((p) => p.plays));
  const max30 = Math.max(1, ...trend30.map((p) => p.plays));
  const total30 = trend30.reduce((sum, p) => sum + p.plays, 0);
  const total30Views = trend30.reduce((sum, p) => sum + p.views, 0);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-ink">统计分析</h2>
        <p className="text-[11px] text-muted">
          数据来自真实事件：同一访客 + 同一游戏 + 同一天只计一次，不保存 IP 原文。
        </p>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "累计游玩", value: formatNumber(overview.totalPlays) },
          { label: "近 30 天游玩", value: formatNumber(total30) },
          { label: "近 30 天浏览", value: formatNumber(total30Views) },
          { label: "投稿总数", value: String(overview.totalGames) },
        ].map((item) => (
          <div key={item.label} className="card-surface p-3.5">
            <p className="text-[11px] text-muted">{item.label}</p>
            <p className="mt-1 text-xl font-black text-ink">{item.value}</p>
          </div>
        ))}
      </section>

      <section className="card-surface p-4">
        <h3 className="text-xs font-bold text-ink">近 7 日趋势</h3>
        <div className="mt-3 flex h-32 items-end gap-1.5" role="img" aria-label="近 7 日游玩趋势">
          {trend7.map((point) => (
            <div key={point.date} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[9px] text-muted">{point.plays || ""}</span>
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t bg-brand/70"
                  style={{ height: `${Math.max(3, (point.plays / max7) * 100)}%` }}
                />
              </div>
              <span className="text-[9px] text-muted">{point.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card-surface p-4">
        <h3 className="text-xs font-bold text-ink">近 30 日趋势（游玩 / 浏览）</h3>
        <div className="mt-3 flex h-28 items-end gap-[3px]" role="img" aria-label="近 30 日趋势">
          {trend30.map((point) => (
            <div key={point.date} className="flex flex-1 flex-col justify-end gap-[2px]" title={`${point.date} 游玩 ${point.plays} / 浏览 ${point.views}`}>
              <div
                className="w-full rounded-t bg-aqua/60"
                style={{ height: `${Math.max(1, (point.views / max30) * 100)}%` }}
              />
              <div
                className="w-full rounded-t bg-brand/80"
                style={{ height: `${Math.max(1, (point.plays / max30) * 100)}%` }}
              />
            </div>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-muted">
          紫色为游玩、青色为浏览。近 30 天共 {total30} 次游玩、{total30Views} 次浏览。
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card-surface p-4">
          <h3 className="text-xs font-bold text-ink">游玩 Top 10</h3>
          <ul className="mt-2 space-y-1">
            {topGames.map((game, index) => (
              <li key={game.id} className="flex items-center gap-2 text-[11px]">
                <span className="w-4 text-center text-muted">{index + 1}</span>
                <Link href={`/games/${game.slug}`} className="min-w-0 flex-1 truncate text-ink hover:text-aqua">
                  {game.title}
                </Link>
                <span className="shrink-0 text-muted">
                  {formatNumber(game.playCount)} 次 / {formatNumber(game.views)} 浏览
                </span>
              </li>
            ))}
            {topGames.length === 0 ? <li className="py-4 text-center text-[11px] text-muted">暂无数据</li> : null}
          </ul>
        </section>

        <section className="card-surface p-4">
          <h3 className="text-xs font-bold text-ink">来源域名分布</h3>
          <ul className="mt-2 space-y-1">
            {domains.map((domain) => (
              <li key={domain.domain} className="flex items-center gap-2 text-[11px]">
                <span className="min-w-0 flex-1 truncate text-ink">{domain.domain}</span>
                <span className="shrink-0 text-muted">
                  {domain.count} 款 · {formatNumber(domain.plays)} 次
                </span>
              </li>
            ))}
            {domains.length === 0 ? <li className="py-4 text-center text-[11px] text-muted">暂无数据</li> : null}
          </ul>
        </section>
      </div>
    </div>
  );
}
