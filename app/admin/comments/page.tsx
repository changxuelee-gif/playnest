import Link from "next/link";
import { prisma } from "@/lib/db";
import { FormButton } from "@/components/admin/form-button";
import { moderateCommentAction } from "@/lib/actions/admin";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: rawStatus } = await searchParams;
  const status = rawStatus === "hidden" ? "hidden" : rawStatus === "all" ? "all" : "visible";

  const [comments, visibleCount, hiddenCount] = await Promise.all([
    prisma.comment.findMany({
      where: status === "all" ? {} : { status },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        game: { select: { title: true, slug: true, status: true } },
        user: { select: { displayName: true, email: true } },
      },
    }),
    prisma.comment.count({ where: { status: "visible" } }),
    prisma.comment.count({ where: { status: "hidden" } }),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-ink">评论管理</h2>
        <p className="text-[11px] text-muted">评论发布后默认可见。违规内容优先隐藏，必要时删除。</p>
      </div>

      <nav aria-label="按状态筛选" className="flex gap-1.5">
        {[
          { value: "visible", label: `可见（${visibleCount}）` },
          { value: "hidden", label: `已隐藏（${hiddenCount}）` },
          { value: "all", label: "全部" },
        ].map((tab) => (
          <Link
            key={tab.value}
            href={tab.value === "visible" ? "/admin/comments" : `/admin/comments?status=${tab.value}`}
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

      <ul className="space-y-2">
        {comments.map((comment) => (
          <li key={comment.id} className="card-surface p-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-[11px] text-ink">
                  {comment.user?.displayName ?? comment.anonymousName}
                  {comment.user ? <Badge tone="brand">注册用户</Badge> : <Badge>游客</Badge>}
                  <Badge tone={comment.status === "visible" ? "ok" : "neutral"}>
                    {comment.status === "visible" ? "可见" : "已隐藏"}
                  </Badge>
                  <span className="text-muted">{formatDateTime(comment.createdAt)}</span>
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{comment.content}</p>
                <p className="mt-1 text-[10px] text-muted">
                  所属游戏：
                  {comment.game.status === "approved" ? (
                    <Link href={`/games/${comment.game.slug}`} className="text-aqua hover:underline">
                      {comment.game.title}
                    </Link>
                  ) : (
                    <span>{comment.game.title}（未上架）</span>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {comment.status === "visible" ? (
                  <FormButton
                    action={moderateCommentAction}
                    fields={{ commentId: comment.id, action: "hide" }}
                    variant="outline"
                  >
                    隐藏
                  </FormButton>
                ) : (
                  <FormButton
                    action={moderateCommentAction}
                    fields={{ commentId: comment.id, action: "show" }}
                    variant="secondary"
                  >
                    恢复可见
                  </FormButton>
                )}
                <FormButton
                  action={moderateCommentAction}
                  fields={{ commentId: comment.id, action: "delete" }}
                  variant="danger"
                  confirm="删除后不可恢复，确认删除该评论？"
                >
                  删除
                </FormButton>
              </div>
            </div>
          </li>
        ))}
        {comments.length === 0 ? (
          <li className="card-surface px-4 py-12 text-center text-[11px] text-muted">暂无评论</li>
        ) : null}
      </ul>
    </div>
  );
}
