"use client";

import { saveSettingAction } from "@/lib/actions/admin";
import { useActionForm } from "@/lib/forms/use-action-form";
import { Button } from "@/components/ui/button";

export function AnnouncementForm({ defaultValue }: { defaultValue: string }) {
  const { state, pending, onSubmit } = useActionForm(saveSettingAction);

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="key" value="announcement" />
      <label htmlFor="announcement" className="sr-only">
        首页公告
      </label>
      <input
        id="announcement"
        name="value"
        defaultValue={defaultValue}
        maxLength={300}
        placeholder="首页公告（留空则不显示）"
        className="h-9 min-w-0 flex-1 rounded-[10px] border border-hair bg-night/60 px-3 text-xs text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
      />
      <Button type="submit" size="sm" variant="secondary" disabled={pending}>
        {pending ? "保存中…" : "保存公告"}
      </Button>
      {state.ok && state.message ? (
        <span role="status" className="text-[11px] text-ok">
          {state.message}
        </span>
      ) : null}
      {state.error ? (
        <span role="alert" className="text-[11px] text-danger">
          {state.error}
        </span>
      ) : null}
    </form>
  );
}
