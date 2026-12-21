import Link from "next/link";
import { prisma } from "@/lib/db";
import { CategoryForm } from "@/components/admin/category-form";
import { FormButton } from "@/components/admin/form-button";
import { deleteCategoryAction } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit } = await searchParams;
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { games: true } } },
  });

  const editing = edit ? categories.find((category) => category.id === edit) : undefined;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-ink">分类管理</h2>
        <p className="text-[11px] text-muted">分类用于游戏归类与 SEO 页面，slug 将出现在 URL 中。</p>
      </div>

      <CategoryForm
        defaults={
          editing
            ? {
                id: editing.id,
                name: editing.name,
                slug: editing.slug,
                description: editing.description,
                icon: editing.icon,
                sortOrder: editing.sortOrder,
              }
            : {}
        }
      />
      {editing ? (
        <p className="text-[11px] text-muted">
          正在编辑「{editing.name}」，
          <Link href="/admin/categories" className="text-aqua hover:underline">
            取消编辑
          </Link>
        </p>
      ) : null}

      <div className="card-surface scroll-x">
        <table className="w-full min-w-[620px] text-left text-[11px]">
          <thead className="border-b border-hair text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">分类</th>
              <th className="px-3 py-2 font-medium">Slug</th>
              <th className="px-3 py-2 font-medium">游戏数</th>
              <th className="px-3 py-2 font-medium">排序</th>
              <th className="px-3 py-2 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b border-hair/60">
                <td className="px-3 py-2.5">
                  <span className="text-ink">
                    {category.icon} {category.name}
                  </span>
                  <span className="block text-muted">{category.description || "—"}</span>
                </td>
                <td className="px-3 py-2.5 text-muted">{category.slug}</td>
                <td className="px-3 py-2.5 text-muted">{category._count.games}</td>
                <td className="px-3 py-2.5 text-muted">{category.sortOrder}</td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      href={`/admin/categories?edit=${category.id}`}
                      className="text-aqua hover:underline"
                    >
                      编辑
                    </Link>
                    <FormButton
                      action={deleteCategoryAction}
                      fields={{ id: category.id }}
                      variant="danger"
                      size="sm"
                      confirm={`确认删除分类「${category.name}」？分类下有游戏时无法删除。`}
                    >
                      删除
                    </FormButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
