import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { PAGE_SIZE } from "@/lib/labels";
import type { Game, Category } from "@prisma/client";

export type GameWithCategory = Game & { category: Category };

export type GameCardData = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  categoryName: string;
  categorySlug: string;
  tags: string;
  coverUrl: string;
  playCount: number;
  publishedAt: Date | null;
  ratingAvg: number;
  ratingCount: number;
  featuredOrder: number | null;
};

export type RatingStat = { avg: number; count: number };

export function toCard(game: GameWithCategory, stat?: RatingStat): GameCardData {
  return {
    id: game.id,
    slug: game.slug,
    title: game.title,
    summary: game.summary,
    categoryName: game.category.name,
    categorySlug: game.category.slug,
    tags: game.tags,
    coverUrl: game.coverUrl,
    playCount: game.playCount,
    publishedAt: game.publishedAt,
    ratingAvg: stat ? Math.round(stat.avg * 10) / 10 : 0,
    ratingCount: stat?.count ?? 0,
    featuredOrder: game.featuredOrder,
  };
}

export async function getRatingMap(gameIds: string[]) {
  if (gameIds.length === 0) return new Map<string, RatingStat>();
  const rows = await prisma.review.groupBy({
    by: ["gameId"],
    where: { gameId: { in: gameIds } },
    _avg: { score: true },
    _count: { _all: true },
  });
  const map = new Map<string, RatingStat>();
  for (const row of rows) {
    map.set(row.gameId, { avg: row._avg.score ?? 0, count: row._count._all });
  }
  return map;
}

export async function attachRatings(games: GameWithCategory[]): Promise<GameCardData[]> {
  const map = await getRatingMap(games.map((g) => g.id));
  return games.map((game) => toCard(game, map.get(game.id)));
}

export type ListGamesParams = {
  page?: number;
  q?: string;
  category?: string;
  sort?: "latest" | "popular" | "rating";
  pageSize?: number;
  tag?: string;
};

export async function listApprovedGames(params: ListGamesParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(48, Math.max(1, params.pageSize ?? PAGE_SIZE));
  const sort = params.sort ?? "latest";

  const where: Prisma.GameWhereInput = { status: "approved" };
  if (params.category) where.category = { slug: params.category };
  if (params.tag) where.tags = { contains: params.tag };
  if (params.q) {
    const q = params.q.trim().slice(0, 60);
    where.OR = [
      { title: { contains: q } },
      { summary: { contains: q } },
      { tags: { contains: q } },
      { developer: { contains: q } },
    ];
  }

  const orderBy: Prisma.GameOrderByWithRelationInput[] =
    sort === "popular"
      ? [{ playCount: "desc" }, { publishedAt: "desc" }]
      : sort === "rating"
        ? [{ reviews: { _count: "desc" } }, { publishedAt: "desc" }]
        : [{ publishedAt: "desc" }, { createdAt: "desc" }];

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { category: true },
    }),
  ]);

  return {
    items: await attachRatings(games),
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getApprovedGameBySlug(slug: string) {
  const game = await prisma.game.findFirst({
    where: { slug, status: "approved" },
    include: { category: true, author: { select: { displayName: true } } },
  });
  return game;
}

export async function getRelatedGames(game: GameWithCategory, limit = 6) {
  const games = await prisma.game.findMany({
    where: { status: "approved", categoryId: game.categoryId, id: { not: game.id } },
    orderBy: [{ playCount: "desc" }],
    take: limit,
    include: { category: true },
  });
  return attachRatings(games);
}

export async function getFeaturedGames(limit = 5) {
  const games = await prisma.game.findMany({
    where: { status: "approved", featuredOrder: { not: null } },
    orderBy: { featuredOrder: "asc" },
    take: limit,
    include: { category: true },
  });
  return attachRatings(games);
}

export async function getLatestGames(limit = 8) {
  const games = await prisma.game.findMany({
    where: { status: "approved" },
    orderBy: [{ publishedAt: "desc" }],
    take: limit,
    include: { category: true },
  });
  return attachRatings(games);
}

export async function getPopularGames(limit = 5) {
  const games = await prisma.game.findMany({
    where: { status: "approved" },
    orderBy: [{ playCount: "desc" }, { views: "desc" }],
    take: limit,
    include: { category: true },
  });
  return attachRatings(games);
}

export type RankPeriod = "day" | "week" | "all";

export async function getRankings(period: RankPeriod, limit = 20) {
  if (period === "all") {
    const games = await prisma.game.findMany({
      where: { status: "approved" },
      orderBy: [{ playCount: "desc" }, { views: "desc" }],
      take: limit,
      include: { category: true },
    });
    return (await attachRatings(games)).map((game, index) => ({
      ...game,
      rank: index + 1,
      periodPlays: game.playCount,
    }));
  }

  const since = new Date();
  if (period === "day") since.setDate(since.getDate() - 1);
  else since.setDate(since.getDate() - 7);

  const grouped = await prisma.playEvent.groupBy({
    by: ["gameId"],
    where: { kind: "play", playedAt: { gte: since } },
    _count: { _all: true },
    orderBy: { _count: { gameId: "desc" } },
    take: limit,
  });

  const ids = grouped.map((g) => g.gameId);
  if (ids.length === 0) return [];

  const games = await prisma.game.findMany({
    where: { id: { in: ids }, status: "approved" },
    include: { category: true },
  });
  const cards = await attachRatings(games);
  const playMap = new Map(grouped.map((g) => [g.gameId, g._count._all]));
  return cards
    .map((card) => ({ ...card, rank: 0, periodPlays: playMap.get(card.id) ?? 0 }))
    .sort((a, b) => b.periodPlays - a.periodPlays)
    .map((card, index) => ({ ...card, rank: index + 1 }));
}

export async function getCategoriesWithCount() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  const counts = await prisma.game.groupBy({
    by: ["categoryId"],
    where: { status: "approved" },
    _count: { _all: true },
  });
  const countMap = new Map(counts.map((c) => [c.categoryId, c._count._all]));
  return categories.map((category) => ({
    ...category,
    gameCount: countMap.get(category.id) ?? 0,
  }));
}

export async function getMySubmissions(userId: string) {
  return prisma.game.findMany({
    where: { authorId: userId },
    orderBy: { updatedAt: "desc" },
    include: { category: true },
  });
}

export async function getMySubmission(id: string, userId: string) {
  return prisma.game.findFirst({
    where: { id, authorId: userId },
    include: { category: true },
  });
}

export async function uniqueSlug(base: string, excludeId?: string) {
  const root = base || "game";
  let candidate = root;
  let index = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.game.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    index += 1;
    candidate = `${root}-${index}`;
  }
}

export async function getCommentStats(gameId: string) {
  return prisma.comment.count({ where: { gameId, status: "visible" } });
}
