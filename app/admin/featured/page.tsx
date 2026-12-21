import Link from "next/link";
import { prisma } from "@/lib/db";
import { FeaturedOrderForm } from "@/components/admin/featured-form";
import { CoverArt } from "@/components/game/cover-art";
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminFeaturedPage() {
  const games = await prisma.game.findMany({
    where: { status: "approved" },
    orderBy: [{ featuredOrder: "asc" }, { playCount: "desc" }],
    take: 60,
    include: { category: { select: { name: true } } },
  });

  const featured = games.filter((game) => game.featuredOrder !== null);
  const others = games.filter((game) => game.featuredOrder === null);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-ink">推荐位管理</h2>
        <p className="text-[11px] text-muted">
          序号越小越靠前，首页「编辑推荐」按序号取前 5 个；留空表示不推荐。
        </p>
      </div>

      <section className="card-surface p-4">
        <h3 className="text-xs font-bold text-ink">当前推荐（{featured.length}）</h3>
        <ul className="mt-2 space-y-1.5">
          {featured.map((game) => (
            <li key={game.id} className="flex flex-wrap items-center gap-2 border-b border-hair/60 pb-1.5">
              <span className="h-9 w-16 shrink-0 overflow-hidden rounded-md border border-white/5">
                <CoverArt title={game.title} coverUrl={game.coverUrl} sizes="64px" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] text-ink">{game.title}</span>
                <span className="block text-[10px] text-muted">
                  {game.category.name} · {formatNumber(game.playCount)} 次游玩
                </span>
              </span>
              <Badge tone="brand">#{game.featuredOrder}</Badge>
              <FeaturedOrderForm gameId={game.id} current={game.featuredOrder} />
            </li>
          ))}
          {featured.length === 0 ? (
            <li className="py-4 text-center text-[11px] text-muted">还没有设置推荐位</li>
          ) : null}
        </ul>
      </section>

      <section className="card-surface p-4">
        <h3 className="text-xs font-bold text-ink">可推荐游戏（已上架）</h3>
        <ul className="mt-2 grid gap-1.5 md:grid-cols-2">
          {others.map((game) => (
            <li key={game.id} className="flex items-center gap-2 rounded-lg border border-hair px-2 py-1.5">
              <span className="min-w-0 flex-1">
                <Link href={`/admin/games/${game.id}`} className="block truncate text-[11px] text-ink hover:text-aqua">
                  {game.title}
                </Link>
                <span className="block text-[10px] text-muted">
                  {game.category.name} · {formatNumber(game.playCount)} 次
                </span>
              </span>
              <FeaturedOrderForm gameId={game.id} current={null} />
            </li>
          ))}
          {others.length === 0 ? (
            <li className="py-4 text-center text-[11px] text-muted">暂无可推荐游戏</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
