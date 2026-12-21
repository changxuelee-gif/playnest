"use client";

import { handleReportAction } from "@/lib/actions/admin";
import { useActionForm } from "@/lib/forms/use-action-form";
import { buttonClass } from "@/components/ui/button";

export function ReportHandleForm({
  reportId,
  targetType,
  defaultNote,
}: {
  reportId: string;
  targetType: string;
  defaultNote: string;
}) {
  const { state, pending, onSubmit } = useActionForm(handleReportAction);

  return (
    <form onSubmit={onSubmit} className="mt-2.5 border-t border-hair pt-2.5">
      <input type="hidden" name="reportId" value={reportId} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor={`note-${reportId}`} className="mb-1 block text-[11px] text-muted">
            处理备注（标记已处理时必填）
          </label>
          <input
            id={`note-${reportId}`}
            name="handleNote"
            defaultValue={defaultNote}
            maxLength={300}
            placeholder="例如：已核实评论含广告，按规则隐藏"
            className="h-8 w-full rounded-md border border-hair bg-night/60 px-2.5 text-xs text-ink focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor={`follow-${reportId}`} className="mb-1 block text-[11px] text-muted">
            连带操作
          </label>
          <select
            id={`follow-${reportId}`}
            name="followUp"
            defaultValue="none"
            className="h-8 rounded-md border border-hair bg-night/60 px-2 text-xs text-ink focus:border-brand focus:outline-none"
          >
            <option value="none">不处理</option>
            {targetType === "comment" ? <option value="hide_comment">隐藏被举报评论</option> : null}
            <option value="remove_game">下架相关游戏</option>
          </select>
        </div>
        <button type="submit" name="decision" value="resolve" disabled={pending} className={buttonClass("success", "sm")}>
          标记已处理
        </button>
        <button type="submit" name="decision" value="dismiss" disabled={pending} className={buttonClass("ghost", "sm")}>
          忽略
        </button>
      </div>
      {state.error ? <p role="alert" className="mt-1 text-[11px] text-danger">{state.error}</p> : null}
      {state.ok && state.message ? <p role="status" className="mt-1 text-[11px] text-ok">{state.message}</p> : null}
    </form>
  );
}
