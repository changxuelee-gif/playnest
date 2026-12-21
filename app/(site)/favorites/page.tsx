import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { GameGrid } from "@/components/game/game-card";
import { peekActor } from "@/lib/auth/anon";
import { prisma } from "@/lib/db";
import { attachRatings } from "@/lib/games";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "我的收藏",
  description: "查看你收藏的网页小游戏。游客收藏保存在当前浏览器，登录后可长期保留。",
  robots: { index: false, follow: false },
  alternates: { canonical: "/favorites" },
};

export default async function FavoritesPage() {
  const actor = await peekActor();

  const favorites = await prisma.favorite.findMany({
    where: actor.userId
      ? { userId: actor.userId }
      : actor.anonymousKey
        ? { anonymousKey: actor.anonymousKey }
        : { id: "__none__" },
    orderBy: { createdAt: "desc" },
    include: { game: { include: { category: true } } },
  });

  const games = favorites.map((item) => item.game).filter((game) => game.status === "approved");
  const cards = await attachRatings(games);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:py-8">
      <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-ink sm:text-3xl">
        <Heart className="h-6 w-6 text-danger" fill="currentColor" aria-hidden />
        我的收藏
      </h1>
      <p className="mt-1.5 text-sm text-muted">
        {actor.user
          ? `已登录账号 ${actor.user.displayName}，收藏会跟随账号保存。`
          : "当前为游客模式，收藏保存在本浏览器；注册登录后可长期保留自己的收藏。"}
      </p>

      {cards.length > 0 ? (
        <div className="mt-5">
          <GameGrid games={cards} />
        </div>
      ) : (
        <div className="card-surface mt-5 flex flex-col items-center gap-2 px-6 py-16 text-center">
          <p className="text-sm text-ink">还没有收藏任何游戏</p>
          <p className="text-xs text-muted">在游戏详情页点击「收藏」，喜欢的游戏就会出现在这里。</p>
          <Link href="/games" className="mt-1 text-xs text-aqua hover:underline">
            去游戏库逛逛
          </Link>
        </div>
      )}
    </div>
  );
}
