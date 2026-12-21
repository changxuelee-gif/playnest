"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonClass } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] 页面渲染失败", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-2xl font-black text-ink">页面出错了（500）</h1>
      <p className="mt-2 text-sm text-muted">
        服务暂时无法完成该请求，请稍后重试。如果问题持续存在，请联系管理员。
      </p>
      <div className="mt-5 flex gap-2">
        <button type="button" onClick={reset} className={buttonClass("primary", "md")}>
          重新加载
        </button>
        <Link href="/" className={buttonClass("secondary", "md")}>
          返回首页
        </Link>
      </div>
    </div>
  );
}
