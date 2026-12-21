import Link from "next/link";
import { prisma } from "@/lib/db";
import { ReportHandleForm } from "@/components/admin/report-handle-form";
import { ReportStatusBadge, Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: rawStatus } = await searchParams;
  const status = rawStatus === "all" ? "all" : rawStatus === "resolved" ? "resolved" : "open";

  const [reports, openCount, resolvedCount] = await Promise.all([
    prisma.report.findMany({
      where: status === "all" ? {} : { status },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { reporter: { select: { displayName: true, email: true } } },
    }),
    prisma.report.count({ where: { status: "open" } }),
    prisma.report.count({ where: { status: { in: ["resolved", "dismissed"] } } }),
  ]);

  const gameIds = reports.filter((r) => r.targetType === "game").map((r) => r.targetId);
  const commentIds = reports.filter((r) => r.targetType === "comment").map((r) => r.targetId);

  const [games, comments] = await Promise.all([
    prisma.game.findMany({
      where: { id: { in: gameIds } },
      select: { id: true, title: true, slug: true, status: true },
    }),
    prisma.comment.findMany({
      where: { id: { in: commentIds } },
      select: {
        id: true,
        content: true,
        status: true,
        game: { select: { title: true, slug: true } },
      },
    }),
  ]);

  const gameMap = new Map(games.map((game) => [game.id, game]));
  const commentMap = new Map(comments.map((comment) => [comment.id, comment]));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-ink">举报处理</h2>
        <p className="text-[11px] text-muted">
          核实后标记已处理并填写备注；可同时隐藏被举报评论或下架相关游戏，操作会写入审计日志。
        </p>
      </div>

      <nav aria-label="按状态筛选" className="flex gap-1.5">
        {[
          { value: "open", label: `待处理（${openCount}）` },
          { value: "resolved", label: `已处理（${resolvedCount}）` },
          { value: "all", label: "全部" },
        ].map((tab) => (
          <Link
            key={tab.value}
            href={tab.value === "open" ? "/admin/reports" : `/admin/reports?status=${tab.value}`}
            className={cn(
              "rounded-full border px-3 py-1 text-[11px]",
              status === tab.value
                ? "border-brand/60 bg-brand/20 text-white"
                : "border-hair text-muted hover:text-ink",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <ul className="space-y-2.5">
        {reports.map((report) => {
          const game = report.targetType === "game" ? gameMap.get(report.targetId) : null;
          const comment = report.targetType === "comment" ? commentMap.get(report.targetId) : null;
          return (
            <li key={report.id} className="card-surface p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-[11px]">
                    <Badge tone={report.targetType === "game" ? "aqua" : "neutral"}>
                      {report.targetType === "game" ? "游戏" : "评论"}
                    </Badge>
                    <span className="text-ink">{report.reason}</span>
                    <ReportStatusBadge status={report.status} />
                    <span className="text-muted">{formatDateTime(report.createdAt)}</span>
                  </p>
                  <p className="mt-1.5 text-[11px] text-muted">
                    举报人：{report.reporter?.displayName ?? (report.anonymousKey ? "游客" : "未知")}
                    {report.reporter?.email ? `（${report.reporter.email}）` : ""}
                  </p>
                  {report.detail ? (
                    <p className="mt-1 rounded-lg border border-hair px-2.5 py-1.5 text-[11px] text-muted">
                      补充说明：{report.detail}
                    </p>
                  ) : null}
                  <p className="mt-1.5 text-[11px] text-muted">
                    对象：
                    {game ? (
                      <Link href={`/admin/games/${game.id}`} className="text-aqua hover:underline">
                        {game.title}（{game.status}）
                      </Link>
                    ) : comment ? (
                      <span>
                        「{comment.content.slice(0, 40)}」· {comment.game.title}（{comment.status}）
                      </span>
                    ) : (
                      <span className="text-danger">对象已删除</span>
                    )}
                  </p>
                  {report.handleNote ? (
                    <p className="mt-1 text-[10px] text-ok">处理备注：{report.handleNote}</p>
                  ) : null}
                </div>
              </div>
              {report.status === "open" ? (
                <ReportHandleForm
                  reportId={report.id}
                  targetType={report.targetType}
                  defaultNote=""
                />
              ) : null}
            </li>
          );
        })}
        {reports.length === 0 ? (
          <li className="card-surface px-4 py-12 text-center text-[11px] text-muted">暂无举报</li>
        ) : null}
      </ul>
    </div>
  );
}
