import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GameGrid } from "@/components/game/game-card";
import { Pagination } from "@/components/ui/pagination";
import { listApprovedGames } from "@/lib/games";
import { prisma } from "@/lib/db";
import { APP_URL, SITE_NAME } from "@/lib/config";

export const dynamic = "force-dynamic";

type Params = { slug: string };
type Search = { page?: string; sort?: string };

async function getCategory(slug: string) {
  return prisma.category.findUnique({ where: { slug } });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "分类不存在", robots: { index: false } };
  return {
    title: { absolute: `${category.name}小游戏大全_免费在线玩 - ${SITE_NAME}` },
    description:
      category.description ||
      `${category.name}类网页小游戏合集，全部经过人工审核，无需下载即可在线游玩。`,
    alternates: { canonical: `/categories/${category.slug}` },
    openGraph: {
      title: `${category.name}小游戏大全`,
      url: `${APP_URL}/categories/${category.slug}`,
      images: ["/og-default.png"],
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Search>;
}) {
  const { slug } = await params;
  const { page, sort } = await searchParams;
  const category = await getCategory(slug);
  if (!category) notFound();

  const currentPage = Math.max(1, Number(page || "1") || 1);
  const result = await listApprovedGames({
    page: currentPage,
    category: slug,
    sort: (sort as "latest" | "popular" | "rating") || "latest",
  });

  const ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.name}小游戏`,
    url: `${APP_URL}/categories/${category.slug}`,
    description: category.description || `${category.name}类网页小游戏合集`,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: APP_URL },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:py-8">
        <nav aria-label="面包屑" className="mb-3 text-[11px] text-muted">
          <Link href="/" className="hover:text-ink">
            首页
          </Link>
          <span className="mx-1">/</span>
          <Link href="/categories" className="hover:text-ink">
            分类
          </Link>
          <span className="mx-1">/</span>
          <span className="text-ink">{category.name}</span>
        </nav>

        <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
          {category.name}小游戏
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {category.description || `收录 ${result.total} 款${category.name}类网页小游戏，无需下载即可游玩。`}
        </p>

        {result.items.length > 0 ? (
          <>
            <div className="mt-5">
              <GameGrid games={result.items} />
            </div>
            <Pagination
              page={result.page}
              pages={result.pages}
              buildHref={(next) =>
                next > 1 ? `/categories/${category.slug}?page=${next}` : `/categories/${category.slug}`
              }
            />
          </>
        ) : (
          <div className="card-surface mt-5 flex flex-col items-center gap-2 px-6 py-16 text-center">
            <p className="text-sm text-ink">该分类暂时还没有上架游戏</p>
            <Link href="/games" className="text-xs text-aqua hover:underline">
              浏览全部游戏
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
