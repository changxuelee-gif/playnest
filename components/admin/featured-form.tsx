"use client";

import { saveFeaturedAction } from "@/lib/actions/admin";
import { useActionForm } from "@/lib/forms/use-action-form";
import { buttonClass } from "@/components/ui/button";

export function FeaturedOrderForm({
  gameId,
  current,
}: {
  gameId: string;
  current: number | null;
}) {
  const { state, pending, onSubmit } = useActionForm(saveFeaturedAction);

  return (
    <form onSubmit={onSubmit} className="flex items-center gap-1.5">
      <input type="hidden" name="gameId" value={gameId} />
      <label htmlFor={`featured-${gameId}`} className="sr-only">
        推荐位序号
      </label>
      <input
        id={`featured-${gameId}`}
        name="featuredOrder"
        type="number"
        min={0}
        max={99}
        defaultValue={current ?? ""}
        placeholder="—"
        className="h-8 w-16 rounded-md border border-hair bg-night/60 px-2 text-xs text-ink focus:border-brand focus:outline-none"
      />
      <button type="submit" disabled={pending} className={buttonClass("secondary", "sm")}>
        {pending ? "…" : "保存"}
      </button>
      {current !== null ? (
        <button
          type="submit"
          name="featuredOrder"
          value=""
          disabled={pending}
          className={buttonClass("ghost", "sm")}
        >
          取消
        </button>
      ) : null}
      {state.error ? <span className="text-[10px] text-danger">{state.error}</span> : null}
      {state.ok && state.message ? <span className="text-[10px] text-ok">{state.message}</span> : null}
    </form>
  );
}
