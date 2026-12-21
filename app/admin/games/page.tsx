import Link from "next/link";
import { prisma } from "@/lib/db";
import { GameStatusBadge, EmbedBadge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { GAME_STATUS_LABEL } from "@/lib/labels";

export const dynamic = "force-dynamic";

const STATUS_TABS = ["all", "pending", "approved", "rejected", "draft", "removed"] as const;

export default async function AdminGamesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const params = await searchParams;
  const status = STATUS_TABS.includes((params.status as (typeof STATUS_TABS)[number]) ?? "all")
    ? (params.status as (typeof STATUS_TABS)[number])
    : "all";
  const q = (params.q || "").slice(0, 60);

  const where = {
    ...(status === "all" ? {} : { status }),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { playUrl: { contains: q } },
            { author: { email: { contains: q } } },
          ],
        }
      : {}),
  };

  const [games, counts] = await Promise.all([
    prisma.game.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: 100,
      include: { category: true, author: { select: { displayName: true, email: true } } },
    }),
    prisma.game.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const countMap = new Map(counts.map((item) => [item.status, item._count._all]));
  const total = counts.reduce((sum, item) => sum + item._count._all, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-ink">游戏审核</h2>
          <p className="text-[11px] text-muted">按状态筛选，进入详情页可试玩、检测并审核。</p>
        </div>
        <form action="/admin/games" className="flex gap-2">
          {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
          <label htmlFor="admin-game-q" className="sr-only">
            搜索游戏
          </label>
          <input
            id="admin-game-q"
            name="q"
            defaultValue={q}
            placeholder="标题 / 网址 / 作者邮箱"
            className="h-9 w-56 rounded-[10px] border border-hair bg-panel px-3 text-xs text-ink focus:border-brand focus:outline-none"
          />
          <button type="submit" className="h-9 rounded-[10px] border border-hair px-3 text-xs text-ink hover:border-brand">
            搜索
          </button>
        </form>
      </div>

      <nav aria-label="按状态筛选" className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab}
            href={tab === "all" ? "/admin/games" : `/admin/games?status=${tab}`}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-[11px]",
              status === tab
                ? "border-brand/60 bg-brand/20 text-white"
                : "border-hair text-muted hover:text-ink",
            )}
          >
            {tab === "all" ? "全部" : GAME_STATUS_LABEL[tab]}（{tab === "all" ? total : (countMap.get(tab) ?? 0)}）
          </Link>
        ))}
      </nav>

      <div className="card-surface scroll-x">
        <table className="w-full min-w-[760px] text-left text-[11px]">
          <thead className="border-b border-hair text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">游戏</th>
              <th className="px-3 py-2 font-medium">分类</th>
              <th className="px-3 py-2 font-medium">作者</th>
              <th className="px-3 py-2 font-medium">状态</th>
              <th className="px-3 py-2 font-medium">检测</th>
              <th className="px-3 py-2 font-medium">更新时间</th>
              <th className="px-3 py-2 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {games.map((game) => (
              <tr key={game.id} className="border-b border-hair/60 hover:bg-white/[0.02]">
                <td className="px-3 py-2.5">
                  <span className="block max-w-[220px] truncate text-ink">{game.title}</span>
                  <span className="block max-w-[220px] truncate text-muted">{game.playUrl}</span>
                </td>
                <td className="px-3 py-2.5 text-muted">{game.category.name}</td>
                <td className="px-3 py-2.5 text-muted">{game.author.displayName}</td>
                <td className="px-3 py-2.5">
                  <GameStatusBadge status={game.status} />
                </td>
                <td className="px-3 py-2.5">
                  <EmbedBadge status={game.embedStatus} />
                </td>
                <td className="px-3 py-2.5 text-muted">{formatDateTime(game.updatedAt)}</td>
                <td className="px-3 py-2.5">
                  <Link href={`/admin/games/${game.id}`} className="text-aqua hover:underline">
                    审核
                  </Link>
                  {game.status === "approved" ? (
                    <>
                      <span className="mx-1 text-muted">/</span>
                      <Link href={`/games/${game.slug}`} className="text-muted hover:text-ink">
                        前台
                      </Link>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
            {games.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-muted">
                  没有符合条件的投稿
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
