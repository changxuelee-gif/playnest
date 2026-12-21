import { prisma } from "@/lib/db";
import { FormButton } from "@/components/admin/form-button";
import { updateUserAction } from "@/lib/actions/admin";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      _count: { select: { games: true, comments: true } },
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-ink">用户管理</h2>
        <p className="text-[11px] text-muted">
          禁用用户会同时清除其登录会话；用户内容保留，不物理删除投稿。
        </p>
      </div>

      <div className="card-surface scroll-x">
        <table className="w-full min-w-[720px] text-left text-[11px]">
          <thead className="border-b border-hair text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">用户</th>
              <th className="px-3 py-2 font-medium">角色</th>
              <th className="px-3 py-2 font-medium">状态</th>
              <th className="px-3 py-2 font-medium">投稿 / 评论</th>
              <th className="px-3 py-2 font-medium">注册时间</th>
              <th className="px-3 py-2 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-hair/60">
                <td className="px-3 py-2.5">
                  <span className="block text-ink">{user.displayName}</span>
                  <span className="block text-muted">{user.email}</span>
                </td>
                <td className="px-3 py-2.5">
                  <Badge tone={user.role === "admin" ? "brand" : "neutral"}>
                    {user.role === "admin" ? "管理员" : "投稿者"}
                  </Badge>
                </td>
                <td className="px-3 py-2.5">
                  <Badge tone={user.status === "active" ? "ok" : "danger"}>
                    {user.status === "active" ? "正常" : "已禁用"}
                  </Badge>
                </td>
                <td className="px-3 py-2.5 text-muted">
                  {user._count.games} / {user._count.comments}
                </td>
                <td className="px-3 py-2.5 text-muted">{formatDateTime(user.createdAt)}</td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    <FormButton
                      action={updateUserAction}
                      fields={{ userId: user.id, action: user.role === "admin" ? "demote" : "promote" }}
                      variant="outline"
                      confirm={
                        user.role === "admin"
                          ? `确认撤销 ${user.displayName} 的管理员权限？`
                          : `确认将 ${user.displayName} 设为管理员？`
                      }
                    >
                      {user.role === "admin" ? "撤销管理员" : "设为管理员"}
                    </FormButton>
                    <FormButton
                      action={updateUserAction}
                      fields={{ userId: user.id, action: user.status === "active" ? "disable" : "enable" }}
                      variant={user.status === "active" ? "danger" : "success"}
                      confirm={
                        user.status === "active"
                          ? `确认禁用 ${user.displayName}？其登录会话将被清除。`
                          : undefined
                      }
                    >
                      {user.status === "active" ? "禁用" : "启用"}
                    </FormButton>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-muted">
                  暂无用户
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
