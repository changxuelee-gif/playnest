"use client";

import { MessageSquarePlus } from "lucide-react";
import { addCommentAction } from "@/lib/actions/interactions";
import { useActionForm } from "@/lib/forms/use-action-form";
import { Button } from "@/components/ui/button";

export function CommentForm({
  gameId,
  defaultName,
  isLoggedIn,
}: {
  gameId: string;
  defaultName: string;
  isLoggedIn: boolean;
}) {
  const { state, pending, onSubmit } = useActionForm(addCommentAction);

  return (
    <form onSubmit={onSubmit} className="card-surface p-4">
      <input type="hidden" name="gameId" value={gameId} />
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
        <MessageSquarePlus className="h-4 w-4 text-brand-soft" aria-hidden />
        发表评论
      </h3>
      {!isLoggedIn ? (
        <div className="mt-2.5">
          <label htmlFor="comment-name" className="mb-1 block text-xs text-muted">
            昵称（可选，最多 20 字）
          </label>
          <input
            id="comment-name"
            name="anonymousName"
            defaultValue={defaultName}
            maxLength={20}
            className="h-9 w-full max-w-xs rounded-[10px] border border-hair bg-night/60 px-3 text-sm text-ink focus:border-brand focus:outline-none"
          />
        </div>
      ) : null}
      <div className="mt-2.5">
        <label htmlFor="comment-content" className="mb-1 block text-xs text-muted">
          评论内容（2–500 字，请勿发布广告或人身攻击）
        </label>
        <textarea
          id="comment-content"
          name="content"
          required
          minLength={2}
          maxLength={500}
          rows={3}
          placeholder="这款游戏哪里好玩？说说你的体验…"
          className="w-full resize-y rounded-[10px] border border-hair bg-night/60 px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
        />
      </div>
      <div className="mt-2 flex items-center gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "发布中…" : "发布评论"}
        </Button>
        {state.error ? (
          <span role="alert" className="text-[11px] text-danger">
            {state.error}
          </span>
        ) : null}
        {state.ok && state.message ? (
          <span role="status" className="text-[11px] text-ok">
            {state.message}
          </span>
        ) : null}
      </div>
    </form>
  );
}
