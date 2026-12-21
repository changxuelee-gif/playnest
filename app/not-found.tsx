import Link from "next/link";
import { LogoMark } from "@/components/site/logo";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <LogoMark size={44} />
      <h1 className="mt-4 text-2xl font-black text-ink">页面不存在（404）</h1>
      <p className="mt-2 text-sm text-muted">
        该游戏可能尚未通过审核、已被下架，或链接输入有误。未上架游戏不会出现在公开页面中。
      </p>
      <div className="mt-5 flex gap-2">
        <Link href="/" className={buttonClass("primary", "md")}>
          返回首页
        </Link>
        <Link href="/games" className={buttonClass("secondary", "md")}>
          浏览游戏库
        </Link>
      </div>
    </div>
  );
}
