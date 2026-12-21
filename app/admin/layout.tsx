import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { AdminNav } from "@/components/admin/admin-nav";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "管理后台",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-hair pb-3">
        <div>
          <h1 className="text-lg font-black text-ink">管理后台</h1>
          <p className="text-[11px] text-muted">所有审核与处置操作都会写入审计日志</p>
        </div>
        <Badge tone="brand">
          管理员：{admin.displayName}
        </Badge>
      </div>
      <div className="grid gap-5 lg:grid-cols-[190px_minmax(0,1fr)]">
        <aside>
          <AdminNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
