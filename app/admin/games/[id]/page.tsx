import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, ScanSearch, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { PlayStage } from "@/components/game/play-stage";
import { ReviewPanel } from "@/components/admin/review-panel";
import { FormButton } from "@/components/admin/form-button";
import { runEmbedCheckAction } from "@/lib/actions/admin";
import { GameStatusBadge, EmbedBadge } from "@/components/ui/badge";
import { isPlayableUrl } from "@/lib/security/url";
import { formatDateTime, parseJsonArray, splitTags } from "@/lib/utils";
import { EMBED_STATUS_LABEL } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function AdminGameReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const game = await prisma.game.findUnique({
    where: { id },
    include: {
      category: true,
      author: { select: { displayName: true, email: true } },
    },
  });
  if (!game) notFound();

  const [auditLogs, reports] = await Promise.all([
    prisma.auditLog.findMany({
      where: { entityType: "game", entityId: game.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { admin: { select: { displayName: true } } },
    }),
    prisma.report.findMany({
      where: { targetType: "game", targetId: game.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const screenshots = parseJsonArray(game.screenshotUrls);
  const playable = isPlayableUrl(game.playUrl);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-ink">{game.title}</h2>
            <GameStatusBadge status={game.status} />
            <EmbedBadge status={game.embedStatus} />
          </div>
          <p className="mt-1 text-[11px] text-muted">
            {game.category.name} · 作者 {game.author.displayName}（{game.author.email}）· 创建于{" "}
            {formatDateTime(game.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <a
            href={game.playUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="flex items-center gap-1 text-aqua hover:underline"
          >
            原始页面
            <ExternalLink className="h-3 w-3" aria-hidden />
          </a>
          <Link href="/admin/games" className="text-muted hover:text-ink">
            返回列表
          </Link>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-4">
          {playable ? (
            <PlayStage url={game.playUrl} title={game.title} slug={game.slug} />
          ) : (
            <div className="card-surface px-4 py-10 text-center text-xs text-warn">
              外链未通过安全校验，禁止加载。请驳回并要求作者更换地址。
            </div>
          )}

          <section className="card-surface p-4">
            <h3 className="text-xs font-bold text-ink">投稿信息</h3>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <dt className="text-muted">简介</dt>
                <dd className="text-ink">{game.summary || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">标签</dt>
                <dd className="text-ink">{splitTags(game.tags).join(" / ") || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">开发商</dt>
                <dd className="text-ink">{game.developer || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">版本</dt>
                <dd className="text-ink">{game.version || "—"}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted">游戏网址</dt>
                <dd className="break-all text-ink">{game.playUrl}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted">来源</dt>
                <dd className="break-all text-ink">
                  {game.sourceName || "—"} {game.sourceUrl ? `· ${game.sourceUrl}` : ""}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted">详细说明</dt>
                <dd className="whitespace-pre-line text-ink">{game.description || "—"}</dd>
              </div>
            </dl>
          </section>

          {screenshots.length > 0 ? (
            <section className="card-surface p-4">
              <h3 className="text-xs font-bold text-ink">投稿截图</h3>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {screenshots.map((src) => (
                  <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                    <img
                      src={src}
                      alt="投稿截图"
                      width={320}
                      height={180}
                      loading="lazy"
                      className="aspect-video w-full rounded-lg border border-hair object-cover"
                    />
                  </a>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          <section className="card-surface p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <ScanSearch className="h-3.5 w-3.5 text-muted" aria-hidden />
              嵌入检测结果
            </h3>
            <dl className="mt-2 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted">状态</dt>
                <dd className="text-ink">{EMBED_STATUS_LABEL[game.embedStatus] ?? game.embedStatus}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">检测时间</dt>
                <dd className="text-ink">{formatDateTime(game.embedCheckedAt)}</dd>
              </div>
              <div>
                <dt className="text-muted">详情</dt>
                <dd className="mt-0.5 leading-relaxed text-ink">{game.embedDetail || "未检测"}</dd>
              </div>
            </dl>
            <div className="mt-2.5">
              <FormButton action={runEmbedCheckAction} fields={{ gameId: game.id }} variant="secondary">
                重新检测
              </FormButton>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              检测仅能反映响应头与可达性，<strong className="text-warn">不代表内容安全</strong>
              ，必须实际试玩。
            </p>
          </section>

          <ReviewPanel
            gameId={game.id}
            status={game.status}
            embedStatus={game.embedStatus}
            rejectReason={game.rejectReason}
            checklist={{
              contentChecked: game.contentChecked,
              screenshotChecked: game.screenshotChecked,
              rightsConfirmed: game.rightsConfirmed,
              securityChecked: game.securityChecked,
            }}
          />

          <section className="card-surface p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <ShieldCheck className="h-3.5 w-3.5 text-muted" aria-hidden />
              相关举报（{reports.length}）
            </h3>
            <ul className="mt-2 space-y-1.5 text-[11px]">
              {reports.map((report) => (
                <li key={report.id} className="rounded-lg border border-hair px-2.5 py-1.5">
                  <p className="text-ink">
                    {report.reason} · {report.status}
                  </p>
                  {report.detail ? <p className="mt-0.5 text-muted">{report.detail}</p> : null}
                </li>
              ))}
              {reports.length === 0 ? <li className="text-muted">暂无举报</li> : null}
            </ul>
          </section>

          <section className="card-surface p-4">
            <h3 className="text-xs font-bold text-ink">审计记录</h3>
            <ul className="mt-2 space-y-1 text-[10px]">
              {auditLogs.map((log) => (
                <li key={log.id} className="flex justify-between gap-2 text-muted">
                  <span className="truncate">
                    {log.admin.displayName} · {log.action}
                  </span>
                  <span className="shrink-0">{formatDateTime(log.createdAt)}</span>
                </li>
              ))}
              {auditLogs.length === 0 ? <li className="text-muted">暂无记录</li> : null}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
