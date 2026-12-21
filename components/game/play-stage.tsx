"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, ExternalLink, Loader2, Maximize2, Play, RotateCcw } from "lucide-react";
import { IFRAME_SANDBOX } from "@/lib/labels";

type Status = "idle" | "loading" | "ready" | "error";

export function PlayStage({ url, title, slug }: { url: string; title: string; slug: string }) {
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [slow, setSlow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const tracked = useRef(false);

  const track = useCallback(
    (kind: "play" | "view") => {
      void fetch("/api/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, kind }),
        keepalive: true,
      }).catch(() => undefined);
    },
    [slug],
  );

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    track("view");
  }, [track]);

  useEffect(() => {
    if (!started || status !== "loading") {
      setSlow(false);
      return;
    }
    const timer = window.setTimeout(() => setSlow(true), 12_000);
    return () => window.clearTimeout(timer);
  }, [started, status]);

  const start = () => {
    setStarted(true);
    setStatus("loading");
    track("play");
  };

  const enterFullscreen = async () => {
    const element = stageRef.current;
    if (!element) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await element.requestFullscreen();
    } catch {
      /* 浏览器不支持时忽略 */
    }
  };

  return (
    <div className="overflow-hidden rounded-[16px] border border-hair bg-panel">
      <div className="flex items-center justify-between gap-2 border-b border-hair px-3 py-2">
        <p className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted sm:text-xs">
          <span
            aria-hidden
            className={`inline-block h-1.5 w-1.5 rounded-full ${
              status === "ready" ? "bg-ok" : status === "error" ? "bg-danger" : "bg-warn"
            }`}
          />
          <span className="truncate">
            {status === "ready"
              ? "游戏已加载 · 第三方内容，平台不保证安全"
              : status === "error"
                ? "加载失败，可尝试新窗口"
                : status === "loading"
                  ? "正在加载第三方游戏…"
                  : "点击开始加载游戏"}
          </span>
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={enterFullscreen}
            aria-label="全屏游玩"
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-white/5 hover:text-ink"
          >
            <Maximize2 className="h-4 w-4" aria-hidden />
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            aria-label="在新窗口打开游戏"
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-white/5 hover:text-ink"
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>

      <div ref={stageRef} className="relative aspect-video w-full bg-night">
        {!started ? (
          <button
            type="button"
            onClick={start}
            className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-panel to-night text-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-[0_10px_30px_-10px_rgba(124,92,252,0.9)] transition-transform duration-150 group-hover:scale-105">
              <Play className="h-6 w-6 translate-x-[1px]" fill="currentColor" aria-hidden />
            </span>
            <span className="text-sm font-semibold text-ink">开始游玩《{title}》</span>
            <span className="max-w-sm px-6 text-[11px] leading-relaxed text-muted">
              游戏由第三方网站提供，以沙箱 iframe 加载。平台无法控制其内容，请注意账号与支付安全。
            </span>
          </button>
        ) : null}

        {started ? (
          <iframe
            title={`${title} 在线游玩`}
            src={url}
            sandbox={IFRAME_SANDBOX}
            referrerPolicy="no-referrer"
            allow="fullscreen; gamepad; accelerometer; gyroscope"
            loading="eager"
            className="absolute inset-0 h-full w-full border-0 bg-black"
            onLoad={() => setStatus("ready")}
            onError={() => setStatus("error")}
          />
        ) : null}

        {started && status === "loading" ? (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-night/80">
            <Loader2 className="h-6 w-6 animate-spin text-brand-soft" aria-hidden />
            <p className="text-xs text-muted">正在加载游戏，请稍候…</p>
          </div>
        ) : null}

        {started && (status === "error" || slow) ? (
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 border-t border-warn/30 bg-night/95 px-4 py-3 text-left sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-[11px] text-warn">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              若长时间空白，可能是该游戏设置了 X-Frame-Options / CSP 禁止嵌入。请尝试新窗口打开。
            </p>
            <span className="flex shrink-0 gap-2">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="rounded-lg bg-brand px-3 py-1.5 text-[11px] font-medium text-white hover:bg-brand-soft"
              >
                新窗口打开
              </a>
              <button
                type="button"
                onClick={() => {
                  setStarted(false);
                  setStatus("idle");
                }}
                className="flex items-center gap-1 rounded-lg border border-hair px-3 py-1.5 text-[11px] text-ink hover:border-brand"
              >
                <RotateCcw className="h-3 w-3" aria-hidden />
                重新加载
              </button>
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
