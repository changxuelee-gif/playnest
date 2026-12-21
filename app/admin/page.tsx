import Link from "next/link";
import { ArrowUpRight, Gamepad2, Users, Flag, MessageSquare, Eye, Clock } from "lucide-react";
import { getOverview, getTrend } from "@/lib/analytics";
import { prisma } from "@/lib/db";
import { AnnouncementForm } from "@/components/admin/announcement-form";
import { GameStatusBadge, EmbedBadge, ReportStatusBadge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

function Stat({
  label,
  value,
  hint,
  Icon,
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  Icon: typeof Gamepad2;
  href?: string;
}) {
  const inner = (
    <>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">{label}</span>
        <Icon className="h-4 w-4 text-muted" aria-hidden />
      </div>
      <p className="mt-1.5 text-2xl font-black text-ink">{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-muted">{hint}</p> : null}
    </>
  );
  return href ? (
    <Link href={href} className="card-surface block p-4 transition-colors hover:border-brand/50">
      {inner}
    </Link>
  ) : (
    <div className="card-surface p-4">{inner}</div>
  );
}

export default async function AdminDashboardPage() {
  const [overview, trend, pending, reports, auditLogs, announcement] = await Promise.all([
    getOverview(),
    getTrend(7),
    prisma.game.findMany({
      where: { status: "pending" },
      orderBy: { updatedAt: "asc" },
      take: 5,
      include: { category: true, author: { select: { displayName: true } } },
    }),
    prisma.report.findMany({
      where: { status: "open" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { admin: { select: { displayName: true } } },
    }),
    prisma.setting.findUnique({ where: { key: "announcement" } }),
  ]);

  const maxPlays = Math.max(1, ...trend.map((point) => point.plays));

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="待审核" value={overview.pendingGames} hint="需人工试玩" Icon={Clock} href="/admin/games?status=pending" />
        <Stat label="已上架游戏" value={overview.approvedGames} hint={`共 ${overview.totalGames} 个投稿`} Icon={Gamepad2} href="/admin/games?status=approved" />
        <Stat label="注册用户" value={overview.totalUsers} hint={`近 7 天新增 ${overview.newUsers7}`} Icon={Users} href="/admin/users" />
        <Stat label="待处理举报" value={overview.openReports} hint={`评论 ${overview.totalComments} 条`} Icon={Flag} href="/admin/reports" />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card-surface p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">近 7 日游玩趋势</h2>
            <Link href="/admin/analytics" className="flex items-center gap-0.5 text-[11px] text-muted hover:text-aqua">
              详细统计
              <ArrowUpRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>
          <p className="mt-1 text-[11px] text-muted">
            近 7 天游玩 {overview.plays7} 次 · 近 30 天 {overview.plays30} 次 · 累计 {overview.totalPlays} 次
          </p>
          <div className="mt-3 flex h-28 items-end gap-1.5" role="img" aria-label="近 7 日游玩趋势柱状图">
            {trend.map((point) => (
              <div key={point.date} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t bg-brand/70"
                    style={{ height: `${Math.max(4, (point.plays / maxPlays) * 100)}%` }}
                    title={`${point.date}: ${point.plays} 次游玩`}
                  />
                </div>
                <span className="text-[9px] text-muted">{point.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-4">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <MessageSquare className="h-4 w-4 text-muted" aria-hidden />
            待处理举报
          </h2>
          <ul className="mt-2.5 space-y-2">
            {reports.map((report) => (
              <li key={report.id} className="flex items-center justify-between gap-2 rounded-lg border border-hair px-2.5 py-2">
                <div className="min-w-0">
                  <p className="truncate text-[11px] text-ink">
                    {report.targetType === "game" ? "游戏" : "评论"} · {report.reason}
                  </p>
                  <p className="text-[10px] text-muted">{formatDateTime(report.createdAt)}</p>
                </div>
                <ReportStatusBadge status={report.status} />
              </li>
            ))}
            {reports.length === 0 ? <li className="py-6 text-center text-[11px] text-muted">暂无待处理举报</li> : null}
          </ul>
          <Link href="/admin/reports" className={buttonClass("secondary", "sm", "mt-3 w-full")}>
            进入举报处理
          </Link>
        </div>
      </section>

      <section className="card-surface p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">审核队列</h2>
          <Link href="/admin/games?status=pending" className="text-[11px] text-muted hover:text-aqua">
            查看全部
          </Link>
        </div>
        <div className="scroll-x mt-2.5">
          <table className="w-full min-w-[520px] text-left text-[11px]">
            <thead className="text-muted">
              <tr className="border-b border-hair">
                <th className="py-1.5 font-medium">游戏</th>
                <th className="py-1.5 font-medium">作者</th>
                <th className="py-1.5 font-medium">状态</th>
                <th className="py-1.5 font-medium">检测</th>
                <th className="py-1.5 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((game) => (
                <tr key={game.id} className="border-b border-hair/60">
                  <td className="py-2">
                    <span className="block text-ink">{game.title}</span>
                    <span className="text-muted">{game.category.name}</span>
                  </td>
                  <td className="py-2 text-muted">{game.author.displayName}</td>
                  <td className="py-2">
                    <GameStatusBadge status={game.status} />
                  </td>
                  <td className="py-2">
                    <EmbedBadge status={game.embedStatus} />
                  </td>
                  <td className="py-2">
                    <Link href={`/admin/games/${game.id}`} className="text-aqua hover:underline">
                      去审核
                    </Link>
                  </td>
                </tr>
              ))}
              {pending.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-muted">
                    审核队列已清空
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card-surface p-4">
          <h2 className="text-sm font-bold text-ink">首页公告</h2>
          <p className="mt-1 mb-2.5 text-[11px] text-muted">显示在首页顶部，留空则隐藏。</p>
          <AnnouncementForm defaultValue={announcement?.value ?? ""} />
        </div>
        <div className="card-surface p-4">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <Eye className="h-4 w-4 text-muted" aria-hidden />
            最近操作日志
          </h2>
          <ul className="mt-2 space-y-1.5">
            {auditLogs.map((log) => (
              <li key={log.id} className="flex items-center justify-between gap-2 text-[10px]">
                <span className="truncate text-muted">
                  <span className="text-ink">{log.admin.displayName}</span> · {log.action} ·{" "}
                  {log.entityType}
                </span>
                <span className="shrink-0 text-muted">{formatDateTime(log.createdAt)}</span>
              </li>
            ))}
            {auditLogs.length === 0 ? (
              <li className="py-6 text-center text-[11px] text-muted">暂无审计记录</li>
            ) : null}
          </ul>
        </div>
      </section>
    </div>
  );
}
