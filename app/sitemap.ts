import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { APP_URL } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${APP_URL}/games`, changeFrequency: "daily", priority: 0.9 },
    { url: `${APP_URL}/rankings`, changeFrequency: "daily", priority: 0.8 },
    { url: `${APP_URL}/categories`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${APP_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${APP_URL}/account/submissions/new`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${APP_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${APP_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${APP_URL}/dmca`, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const [games, categories] = await Promise.all([
      prisma.game.findMany({
        where: { status: "approved" },
        select: { slug: true, updatedAt: true },
        orderBy: { publishedAt: "desc" },
        take: 5000,
      }),
      prisma.category.findMany({
        select: { slug: true, _count: { select: { games: { where: { status: "approved" } } } } },
      }),
    ]);

    return [
      ...staticRoutes,
      ...categories
        .filter((category) => category._count.games > 0)
        .map((category) => ({
          url: `${APP_URL}/categories/${category.slug}`,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        })),
      ...games.map((game) => ({
        url: `${APP_URL}/games/${game.slug}`,
        lastModified: game.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch (error) {
    console.error("[sitemap] 读取数据失败，仅输出静态页", error);
    return staticRoutes;
  }
}
