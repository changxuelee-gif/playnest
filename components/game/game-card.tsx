import Link from "next/link";
import { Star, Play } from "lucide-react";
import { CoverArt } from "@/components/game/cover-art";
import { Badge } from "@/components/ui/badge";
import type { GameCardData } from "@/lib/games";
import { formatNumber, splitTags } from "@/lib/utils";

export function GameCard({ game, priority }: { game: GameCardData; priority?: boolean }) {
  const tags = splitTags(game.tags).slice(0, 2);
  return (
    <Link
      href={`/games/${game.slug}`}
      className="group block rounded-[16px] border border-hair bg-panel/70 p-2 transition-[transform,border-color,background-color] duration-150 hover:-translate-y-0.5 hover:border-brand/60 hover:bg-panel focus-visible:-translate-y-0.5"
    >
      <div className="relative aspect-video overflow-hidden rounded-[12px] border border-white/5">
        <CoverArt title={game.title} coverUrl={game.coverUrl} priority={priority} />
        <span className="absolute inset-0 flex items-center justify-center bg-night/55 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white shadow-lg">
            <Play className="h-4 w-4 translate-x-[1px]" fill="currentColor" aria-hidden />
          </span>
        </span>
        <span className="absolute top-2 left-2">
          <Badge tone="brand">{game.categoryName}</Badge>
        </span>
      </div>
      <div className="px-1.5 pt-2.5 pb-1.5">
        <h3 className="truncate text-sm font-semibold text-ink group-hover:text-white">{game.title}</h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted">
          {game.summary || tags.join(" · ") || "网页小游戏"}
        </p>
        <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
          <span className="flex items-center gap-1">
            <Star className="h-3 w-3 text-warn" fill="currentColor" aria-hidden />
            {game.ratingCount > 0 ? game.ratingAvg.toFixed(1) : "暂无评分"}
            {game.ratingCount > 0 ? <span className="text-muted/70">({game.ratingCount})</span> : null}
          </span>
          <span className="flex items-center gap-1">
            <Play className="h-3 w-3" aria-hidden />
            {formatNumber(game.playCount)}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function GameGrid({ games }: { games: GameCardData[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {games.map((game, index) => (
        <GameCard key={game.id} game={game} priority={index < 4} />
      ))}
    </div>
  );
}
