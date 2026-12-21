import type { Metadata } from "next";
import Link from "next/link";
import { Plus, ChevronRight, Clock } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getMySubmissions } from "@/lib/games";
import { GameStatusBadge, EmbedBadge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";
import type { GameWithCategory } from "@/lib/games";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "我的投稿",
  description: "查看投稿状态、驳回原因并修改重新提交。",
  robots: { index: false, follow: false },
};

const STEPS = ["提交资料", "等待审核", "审核结果", "正式上架"];

function Timeline({ game }: { game: GameWithCategory }) {
  const activeIndex =
    game.status === "draft" ? 0 : game.status === "pending" ? 1 : game.status === "approved" ? 3 : 2;

  return (
    <ol className="mt-3 flex items-center gap-1.5 text-[10px]">
      {STEPS.map((step, index) => (
        <li key={step} className="flex items-center gap-1.5">
          <span
            className={
              index <= activeIndex
                ? "rounded-full border border-brand/40 bg-brand/15 px-2 py-0.5 text-brand-soft"
                : "rounded-full border border-hair px-2 py-0.5 text-muted"
            }
          >
            {step}
          </span>
          {index < STEPS.length - 1 ? (
            <ChevronRight className="h-3 w-3 text-muted/60" aria-hidden />
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export default async function MySubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string }>;
}) {
  const user = await requireUser("/account/submissions");
  const [submissions, params] = await Promise.all([getMySubmissions(user.id), searchParams]);

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-ink">我的投稿</h1>
          <p className="mt-1.5 text-sm text-muted">
            共 {submissions.length} 个投稿。驳回后可修改并重新提交，上架后不可自行修改。
          </p>
        </div>
        <Link href="/account/submissions/new" className={buttonClass("primary", "md")}>
          <Plus className="h-4 w-4" aria-hidden />
          新建投稿
        </Link>
      </div>

      {params.submitted === "1" ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-ok/40 bg-ok/10 px-3.5 py-2.5 text-xs text-ok"
        >
          已提交审核，管理员会实际试玩并完成四项审核，请留意状态变化。
        </p>
      ) : null}

      <ul className="mt-5 space-y-3">
        {submissions.map((game) => (
          <li key={game.id} className="card-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-sm font-semibold text-ink">{game.title}</h2>
                  <GameStatusBadge status={game.status} />
                  <EmbedBadge status={game.embedStatus} />
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                  <span>{game.category.name}</span>
                  <span aria-hidden>·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden />
                    更新于 {formatDateTime(game.updatedAt)}
                  </span>
                  <span aria-hidden>·</span>
                  <span className="truncate">{game.playUrl}</span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/account/submissions/${game.id}/edit`}
                  className={buttonClass("secondary", "sm")}
                >
                  编辑
                </Link>
                {game.status === "approved" ? (
                  <Link href={`/games/${game.slug}`} className={buttonClass("outline", "sm")}>
                    查看
                  </Link>
                ) : null}
              </div>
            </div>

            <Timeline game={game} />

            {game.status === "rejected" && game.rejectReason ? (
              <p className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] leading-relaxed text-danger">
                驳回原因：{game.rejectReason}
              </p>
            ) : null}
            {game.status === "removed" ? (
              <p className="mt-3 rounded-lg border border-warn/30 bg-warn/10 px-3 py-2 text-[11px] text-warn">
                该游戏已被管理员下架，如有疑问请联系 support@playnest.example。
              </p>
            ) : null}
          </li>
        ))}
        {submissions.length === 0 ? (
          <li className="card-surface flex flex-col items-center gap-2 px-6 py-16 text-center">
            <p className="text-sm text-ink">还没有投稿</p>
            <p className="text-xs text-muted">提交你的网页小游戏，通过审核后即可出现在游戏库与搜索中。</p>
            <Link href="/account/submissions/new" className="mt-1 text-xs text-aqua hover:underline">
              开始投稿
            </Link>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
