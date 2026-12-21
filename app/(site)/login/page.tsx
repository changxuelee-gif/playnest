import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth/session";
import { LogoMark } from "@/components/site/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "登录",
  description: "登录 PlayNest 游巢账号，管理投稿与收藏。",
  robots: { index: false, follow: true },
  alternates: { canonical: "/login" },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/account/submissions");
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account/submissions";

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-14">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <LogoMark size={40} />
        <h1 className="text-xl font-black text-ink">登录游巢</h1>
        <p className="text-xs text-muted">投稿、收藏与评论都需要登录账号</p>
      </div>
      <div className="card-surface p-5 sm:p-6">
        <LoginForm next={safeNext} />
      </div>
    </div>
  );
}
