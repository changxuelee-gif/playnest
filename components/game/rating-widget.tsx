"use client";

import { Star } from "lucide-react";
import { rateGameAction, clearRatingAction } from "@/lib/actions/interactions";
import { useActionForm } from "@/lib/forms/use-action-form";

export function RatingWidget({
  gameId,
  avg,
  count,
  myScore,
}: {
  gameId: string;
  avg: number;
  count: number;
  myScore: number | null;
}) {
  const { state, pending, onSubmit } = useActionForm(rateGameAction);
  const { state: clearState, pending: clearing, onSubmit: onClear } = useActionForm(clearRatingAction);

  return (
    <div className="card-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-muted">玩家评分</p>
          <p className="mt-0.5 text-lg font-bold text-ink">
            {count > 0 ? avg.toFixed(1) : "暂无"}
            <span className="ml-1 text-xs font-normal text-muted">
              {count > 0 ? `/ 5 · ${count} 人评分` : "还没有人评分"}
            </span>
          </p>
        </div>
        {myScore ? (
          <form onSubmit={onClear}>
            <input type="hidden" name="gameId" value={gameId} />
            <button
              type="submit"
              disabled={clearing}
              className="text-[11px] text-muted underline-offset-2 hover:text-danger hover:underline"
            >
              取消我的 {myScore} 星
            </button>
          </form>
        ) : null}
      </div>

      <form onSubmit={onSubmit} className="mt-2.5">
        <input type="hidden" name="gameId" value={gameId} />
        <div role="group" aria-label="为游戏评分" className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((score) => {
            const active = myScore !== null ? score <= myScore : false;
            return (
              <button
                key={score}
                type="submit"
                name="score"
                value={score}
                disabled={pending}
                aria-label={`评 ${score} 星`}
                className="rounded p-0.5 transition-transform duration-150 hover:scale-110 disabled:opacity-60"
              >
                <Star
                  className={`h-6 w-6 ${active ? "text-warn" : "text-muted/40"}`}
                  fill={active ? "currentColor" : "none"}
                  aria-hidden
                />
              </button>
            );
          })}
          <span className="ml-1.5 text-[11px] text-muted">
            {pending ? "提交中…" : myScore ? `我的评分：${myScore} 星` : "点击星星评分"}
          </span>
        </div>
        {state.error ? (
          <p role="alert" className="mt-1.5 text-[11px] text-danger">
            {state.error}
          </p>
        ) : null}
        {state.ok && state.message ? (
          <p role="status" className="mt-1.5 text-[11px] text-ok">
            {state.message}
          </p>
        ) : null}
        {clearState.ok && clearState.message ? (
          <p role="status" className="mt-1.5 text-[11px] text-ok">
            {clearState.message}
          </p>
        ) : null}
      </form>
    </div>
  );
}
