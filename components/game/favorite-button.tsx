"use client";

import { Heart } from "lucide-react";
import { toggleFavoriteAction } from "@/lib/actions/interactions";
import { useActionForm } from "@/lib/forms/use-action-form";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  gameId,
  initial,
}: {
  gameId: string;
  initial: boolean;
}) {
  const { state, pending, onSubmit } = useActionForm(toggleFavoriteAction);
  const favorited = state.ok
    ? (state.message ?? "").includes("加入收藏")
    : initial;

  return (
    <form onSubmit={onSubmit} className="inline-flex flex-col items-start">
      <input type="hidden" name="gameId" value={gameId} />
      <button
        type="submit"
        disabled={pending}
        aria-pressed={favorited}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-xs font-medium transition-colors duration-150",
          favorited
            ? "border-danger/50 bg-danger/15 text-danger"
            : "border-hair text-muted hover:border-brand/60 hover:text-ink",
        )}
      >
        <Heart className="h-4 w-4" fill={favorited ? "currentColor" : "none"} aria-hidden />
        {pending ? "处理中…" : favorited ? "已收藏" : "收藏"}
      </button>
      {state.error ? (
        <span role="alert" className="mt-1 text-[11px] text-danger">
          {state.error}
        </span>
      ) : null}
    </form>
  );
}
