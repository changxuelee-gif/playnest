import { cn } from "@/lib/utils";
import { GAME_STATUS_LABEL, EMBED_STATUS_LABEL, REPORT_STATUS_LABEL } from "@/lib/labels";

const toneMap = {
  neutral: "bg-white/8 text-muted border-hair",
  brand: "bg-brand/15 text-brand-soft border-brand/35",
  ok: "bg-ok/12 text-ok border-ok/35",
  warn: "bg-warn/12 text-warn border-warn/35",
  danger: "bg-danger/12 text-danger border-danger/35",
  aqua: "bg-aqua/12 text-aqua border-aqua/35",
} as const;

export type BadgeTone = keyof typeof toneMap;

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        toneMap[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const statusTone: Record<string, BadgeTone> = {
  draft: "neutral",
  pending: "warn",
  rejected: "danger",
  approved: "ok",
  removed: "neutral",
};

export function GameStatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone[status] ?? "neutral"}>{GAME_STATUS_LABEL[status] ?? status}</Badge>;
}

const embedTone: Record<string, BadgeTone> = {
  embeddable: "ok",
  blocked: "danger",
  error: "warn",
  unknown: "neutral",
};

export function EmbedBadge({ status }: { status: string }) {
  return <Badge tone={embedTone[status] ?? "neutral"}>{EMBED_STATUS_LABEL[status] ?? status}</Badge>;
}

const reportTone: Record<string, BadgeTone> = {
  open: "warn",
  resolved: "ok",
  dismissed: "neutral",
};

export function ReportStatusBadge({ status }: { status: string }) {
  return <Badge tone={reportTone[status] ?? "neutral"}>{REPORT_STATUS_LABEL[status] ?? status}</Badge>;
}
