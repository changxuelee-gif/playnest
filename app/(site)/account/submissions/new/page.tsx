import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { SubmissionForm } from "@/components/game/submission-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "提交游戏",
  description: "提交你的网页小游戏，人工审核通过后收录到 PlayNest 游巢。",
  robots: { index: true, follow: true },
  alternates: { canonical: "/account/submissions/new" },
};

export default async function NewSubmissionPage() {
  await requireUser("/account/submissions/new");
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });

  return (
    <div className="mx-auto w-full max-w-[860px] px-4 py-6 sm:py-8">
      <nav aria-label="面包屑" className="mb-3 text-[11px] text-muted">
        <Link href="/account/submissions" className="hover:text-ink">
          我的投稿
        </Link>
        <span className="mx-1">/</span>
        <span className="text-ink">新建投稿</span>
      </nav>
      <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">提交你的网页小游戏</h1>
      <p className="mt-1.5 mb-5 max-w-2xl text-sm text-muted">
        平台不托管游戏文件，仅收录可公开访问的 HTTPS 网页游戏。请如实填写来源与授权信息，管理员会实际试玩后审核。
      </p>
      <SubmissionForm categories={categories} />
    </div>
  );
}
