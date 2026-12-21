import "server-only";
import { prisma } from "@/lib/db";
import { daysAgo, todayKey } from "@/lib/utils";

export type TrackResult = { counted: boolean };

/**
 * 记录游玩/浏览事件。同一 session + 同一游戏 + 同一天只计一次，防刷新刷量。
 */
export async function trackEvent(gameId: string, sessionKey: string, kind: "play" | "view") {
  const date = todayKey();
  const existing = await prisma.playEvent.findUnique({
    where: { gameId_sessionKey_date_kind: { gameId, sessionKey, date, kind } },
    select: { id: true },
  });
  if (existing) return { counted: false };

  try {
    await prisma.playEvent.create({
      data: { gameId, sessionKey, kind, date },
    });
  } catch {
    return { counted: false }; // 并发下唯一约束命中，已计过
  }
  await prisma.game.update({
    where: { id: gameId },
    data: kind === "play" ? { playCount: { increment: 1 } } : { views: { increment: 1 } },
  });
  return { counted: true };
}

export type TrendPoint = { date: string; plays: number; views: number };

export async function getTrend(days: number): Promise<TrendPoint[]> {
  const since = daysAgo(days - 1);
  const events = await prisma.playEvent.groupBy({
    by: ["date", "kind"],
    where: { playedAt: { gte: since } },
    _count: { _all: true },
  });
  const map = new Map<string, TrendPoint>();
  for (let i = 0; i < days; i += 1) {
    const d = daysAgo(days - 1 - i);
    const key = todayKey(d);
    map.set(key, { date: key, plays: 0, views: 0 });
  }
  for (const event of events) {
    const point = map.get(event.date);
    if (!point) continue;
    if (event.kind === "play") point.plays += event._count._all;
    else point.views += event._count._all;
  }
  return Array.from(map.values());
}

export async function getOverview() {
  const since7 = daysAgo(6);
  const since30 = daysAgo(29);

  const [
    totalGames,
    pendingGames,
    approvedGames,
    totalUsers,
    totalComments,
    openReports,
    plays7,
    plays30,
    newUsers7,
    submissionsPending,
  ] = await Promise.all([
    prisma.game.count(),
    prisma.game.count({ where: { status: "pending" } }),
    prisma.game.count({ where: { status: "approved" } }),
    prisma.user.count(),
    prisma.comment.count({ where: { status: "visible" } }),
    prisma.report.count({ where: { status: "open" } }),
    prisma.playEvent.count({ where: { kind: "play", playedAt: { gte: since7 } } }),
    prisma.playEvent.count({ where: { kind: "play", playedAt: { gte: since30 } } }),
    prisma.user.count({ where: { createdAt: { gte: since7 } } }),
    prisma.game.count({ where: { status: "pending" } }),
  ]);

  const totalPlays = await prisma.game.aggregate({ _sum: { playCount: true } });

  return {
    totalGames,
    pendingGames,
    approvedGames,
    totalUsers,
    totalComments,
    openReports,
    plays7,
    plays30,
    newUsers7,
    submissionsPending,
    totalPlays: totalPlays._sum.playCount ?? 0,
  };
}

export async function getSourceDomains(limit = 10) {
  const games = await prisma.game.findMany({
    where: { status: "approved" },
    select: { sourceUrl: true, playUrl: true, playCount: true },
  });
  const map = new Map<string, { domain: string; count: number; plays: number }>();
  for (const game of games) {
    const raw = game.sourceUrl || game.playUrl;
    let domain = "未知来源";
    try {
      domain = new URL(raw).hostname;
    } catch {
      /* ignore */
    }
    const entry = map.get(domain) ?? { domain, count: 0, plays: 0 };
    entry.count += 1;
    entry.plays += game.playCount;
    map.set(domain, entry);
  }
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function getTopGamesByPlays(limit = 10) {
  return prisma.game.findMany({
    where: { status: "approved" },
    orderBy: { playCount: "desc" },
    take: limit,
    select: { id: true, title: true, slug: true, playCount: true, views: true },
  });
}
