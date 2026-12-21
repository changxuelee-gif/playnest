import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getMySubmission } from "@/lib/games";
import { prisma } from "@/lib/db";
import { SubmissionForm } from "@/components/game/submission-form";
import { GameStatusBadge } from "@/components/ui/badge";
import { parseJsonArray } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "编辑投稿",
  robots: { index: false, follow: false },
};

export default async function EditSubmissionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/account/submissions");
  const { id } = await params;
  const game = await getMySubmission(id, user.id);
  if (!game) notFound();

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });

  const screenshots = parseJsonArray(game.screenshotUrls).join("\n");
  const locked = ["approved", "removed"].includes(game.status) && user.role !== "admin";

  return (
    <div className="mx-auto w-full max-w-[860px] px-4 py-6 sm:py-8">
      <nav aria-label="面包屑" className="mb-3 text-[11px] text-muted">
        <Link href="/account/submissions" className="hover:text-ink">
          我的投稿
        </Link>
        <span className="mx-1">/</span>
        <span className="text-ink">编辑</span>
      </nav>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">{game.title}</h1>
        <GameStatusBadge status={game.status} />
      </div>
      {game.status === "rejected" && game.rejectReason ? (
        <p className="mt-3 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs leading-relaxed text-danger">
          驳回原因：{game.rejectReason}
          <br />
          修改后再次点击「提交审核」即可重新进入队列。
        </p>
      ) : null}
      {locked ? (
        <p className="mt-3 rounded-xl border border-warn/30 bg-warn/10 px-3.5 py-2.5 text-xs text-warn">
          该游戏已上架或被下架，如需修改请联系管理员。
        </p>
      ) : null}

      <div className="mt-5">
        <SubmissionForm
          categories={categories}
          defaults={{
            id: game.id,
            title: game.title,
            summary: game.summary,
            description: game.description,
            categoryId: game.categoryId,
            tags: game.tags,
            coverUrl: game.coverUrl,
            screenshotUrls: screenshots,
            playUrl: game.playUrl,
            sourceName: game.sourceName,
            sourceUrl: game.sourceUrl,
            developer: game.developer,
            version: game.version,
            rightsConfirmed: game.rightsConfirmed,
            status: game.status,
          }}
        />
      </div>
    </div>
  );
}
