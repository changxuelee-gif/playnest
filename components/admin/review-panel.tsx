"use client";

import { CheckCircle2, XCircle, ShieldOff, ShieldCheck, AlertCircle } from "lucide-react";
import { reviewDecisionAction } from "@/lib/actions/admin";
import { useActionForm } from "@/lib/forms/use-action-form";
import { buttonClass } from "@/components/ui/button";

type Checklist = {
  contentChecked: boolean;
  screenshotChecked: boolean;
  rightsConfirmed: boolean;
  securityChecked: boolean;
};

export function ReviewPanel({
  gameId,
  checklist,
  rejectReason,
  status,
  embedStatus,
}: {
  gameId: string;
  checklist: Checklist;
  rejectReason: string;
  status: string;
  embedStatus: string;
}) {
  const { state, pending, onSubmit } = useActionForm(reviewDecisionAction);

  const items: Array<{ name: keyof Checklist; label: string; hint: string }> = [
    { name: "contentChecked", label: "内容合规", hint: "已实际试玩，无违法/色情/赌博/恶意诱导" },
    { name: "screenshotChecked", label: "截图真实", hint: "封面与截图与游戏画面一致" },
    { name: "rightsConfirmed", label: "版权成立", hint: "授权声明成立，来源可追溯" },
    { name: "securityChecked", label: "外链安全", hint: "已确认检测结果，无内网/危险协议" },
  ];

  return (
    <form onSubmit={onSubmit} className="card-surface p-4">
      <input type="hidden" name="gameId" value={gameId} />

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-ink">审核清单（四项必审）</h2>
        {embedStatus === "blocked" ? (
          <span className="flex items-center gap-1 text-[11px] text-warn">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden />
            嵌入被拒，站内可能无法直接试玩
          </span>
        ) : null}
      </div>

      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.name}>
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                name={item.name}
                defaultChecked={checklist[item.name]}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-hair accent-[#7C5CFC]"
              />
              <span>
                <span className="block text-xs font-medium text-ink">{item.label}</span>
                <span className="block text-[11px] text-muted">{item.hint}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className="mt-3">
        <label htmlFor="rejectReason" className="mb-1 block text-xs text-muted">
          驳回原因（驳回时必填，至少 5 字，作者可见）
        </label>
        <textarea
          id="rejectReason"
          name="rejectReason"
          rows={3}
          maxLength={500}
          defaultValue={rejectReason}
          placeholder="例如：游戏页面含诱导付费弹窗，请移除后重新提交"
          className="w-full resize-y rounded-[10px] border border-hair bg-night/60 px-3 py-2 text-xs text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
        />
      </div>

      {state.error ? (
        <p role="alert" className="mt-2.5 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-[11px] text-danger">
          {state.error}
        </p>
      ) : null}
      {state.ok && state.message ? (
        <p role="status" className="mt-2.5 rounded-lg border border-ok/40 bg-ok/10 px-3 py-2 text-[11px] text-ok">
          {state.message}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="submit"
          name="decision"
          value="approve"
          disabled={pending}
          className={buttonClass("success", "sm")}
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
          通过并上架
        </button>
        <button
          type="submit"
          name="decision"
          value="reject"
          disabled={pending}
          className={buttonClass("danger", "sm")}
        >
          <XCircle className="h-3.5 w-3.5" aria-hidden />
          驳回
        </button>
        {status === "removed" ? (
          <button
            type="submit"
            name="decision"
            value="republish"
            disabled={pending}
            className={buttonClass("secondary", "sm")}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            恢复上架
          </button>
        ) : (
          <button
            type="submit"
            name="decision"
            value="remove"
            disabled={pending}
            className={buttonClass("outline", "sm")}
          >
            <ShieldOff className="h-3.5 w-3.5" aria-hidden />
            下架
          </button>
        )}
      </div>
      <p className="mt-2 text-[10px] text-muted">
        通过审核需勾选全部四项。检测失败不代表内容安全，请务必实际试玩后再决定。
      </p>
    </form>
  );
}
