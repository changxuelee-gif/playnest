import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { getCurrentUser } from "@/lib/auth/session";
import { LogoMark } from "@/components/site/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "注册",
  description: "注册 PlayNest 游巢账号，提交你的网页小游戏并获得收录。",
  robots: { index: false, follow: true },
  alternates: { canonical: "/register" },
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/account/submissions");

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-14">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <LogoMark size={40} />
        <h1 className="text-xl font-black text-ink">创建账号</h1>
        <p className="text-xs text-muted">投稿网页小游戏，或收藏喜欢的作品</p>
      </div>
      <div className="card-surface p-5 sm:p-6">
        <RegisterForm />
      </div>
    </div>
  );
}
