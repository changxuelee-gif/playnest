"use client";

import { useRef, useState } from "react";
import { Flag } from "lucide-react";
import { reportAction } from "@/lib/actions/interactions";
import { useActionForm } from "@/lib/forms/use-action-form";
import { REPORT_REASONS } from "@/lib/labels";

export function ReportDialog({
  targetType,
  targetId,
  label = "举报",
  compact = false,
}: {
  targetType: "game" | "comment";
  targetId: string;
  label?: string;
  compact?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { state, pending, onSubmit } = useActionForm(reportAction);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          dialogRef.current?.showModal();
        }}
        className={
          compact
            ? "text-[11px] text-muted underline-offset-2 hover:text-danger hover:underline"
            : "inline-flex items-center gap-1 text-[11px] text-muted hover:text-danger"
        }
      >
        <Flag className="h-3.5 w-3.5" aria-hidden />
        {label}
      </button>

      <dialog
        ref={dialogRef}
        aria-label="举报表单"
        onClose={() => setOpen(false)}
        className="w-[min(92vw,440px)] rounded-[16px] border border-hair bg-panel p-0 text-ink backdrop:bg-night/80"
      >
        {open ? (
          <form onSubmit={onSubmit} className="p-5">
            <input type="hidden" name="targetType" value={targetType} />
            <input type="hidden" name="targetId" value={targetId} />
            <h2 className="text-base font-bold">举报{targetType === "game" ? "游戏" : "评论"}</h2>
            <p className="mt-1 text-xs text-muted">
              请如实填写。恶意举报可能影响你的账号使用。管理员会核实并记录处理结果。
            </p>

            <div className="mt-4">
              <label htmlFor={`report-reason-${targetId}`} className="mb-1 block text-xs text-muted">
                举报原因
              </label>
              <select
                id={`report-reason-${targetId}`}
                name="reason"
                required
                className="h-10 w-full rounded-[10px] border border-hair bg-night/60 px-3 text-sm text-ink focus:border-brand focus:outline-none"
              >
                <option value="">请选择</option>
                {REPORT_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3">
              <label htmlFor={`report-detail-${targetId}`} className="mb-1 block text-xs text-muted">
                补充说明（可选，最多 500 字）
              </label>
              <textarea
                id={`report-detail-${targetId}`}
                name="detail"
                rows={3}
                maxLength={500}
                className="w-full resize-y rounded-[10px] border border-hair bg-night/60 px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>

            {state.error ? (
              <p role="alert" className="mt-3 text-xs text-danger">
                {state.error}
              </p>
            ) : null}
            {state.ok && state.message ? (
              <p role="status" className="mt-3 text-xs text-ok">
                {state.message}
              </p>
            ) : null}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="h-9 rounded-[10px] border border-hair px-3.5 text-xs text-muted hover:text-ink"
              >
                关闭
              </button>
              {state.ok ? null : (
                <button
                  type="submit"
                  disabled={pending}
                  className="h-9 rounded-[10px] bg-danger px-3.5 text-xs font-medium text-white disabled:opacity-60"
                >
                  {pending ? "提交中…" : "提交举报"}
                </button>
              )}
            </div>
          </form>
        ) : null}
      </dialog>
    </>
  );
}
