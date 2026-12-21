"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

async function uploadFile(file: File) {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/uploads", { method: "POST", body });
  const json = (await response.json()) as { data?: { url: string }; error?: { message: string } };
  if (!response.ok || !json.data) {
    throw new Error(json.error?.message || "上传失败");
  }
  return json.data.url;
}

export function CoverUpload({ name, defaultValue }: { name: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      setValue(await uploadFile(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-hair px-3 text-xs text-ink hover:border-brand disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <ImagePlus className="h-3.5 w-3.5" aria-hidden />}
          {busy ? "上传中…" : "上传封面"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />
        <input
          aria-label="封面图片地址"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="或直接填写图片 URL（https://…）"
          maxLength={500}
          className="h-9 min-w-0 flex-1 rounded-[10px] border border-hair bg-night/60 px-3 text-xs text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
        />
        {value ? (
          <button
            type="button"
            onClick={() => setValue("")}
            aria-label="清除封面"
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:text-danger"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </div>
      {value ? (
        <img
          src={value}
          alt="封面预览"
          width={320}
          height={180}
          className="mt-2 aspect-video w-40 rounded-lg border border-hair object-cover"
        />
      ) : null}
      {error ? <p className="mt-1.5 text-[11px] text-danger">{error}</p> : null}
      <p className="mt-1.5 text-[11px] text-muted">支持 PNG / JPEG / WEBP，单张不超过 5MB。</p>
    </div>
  );
}

export function ScreenshotsField({ name, defaultValue }: { name: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const items = value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);

  const setItems = (next: string[]) => setValue(next.join("\n"));

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setBusy(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files).slice(0, 6 - items.length)) {
        urls.push(await uploadFile(file));
      }
      setItems([...items, ...urls].slice(0, 6));
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <textarea name={name} value={value} onChange={(event) => setValue(event.target.value)} className="hidden" readOnly />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy || items.length >= 6}
          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-hair px-3 text-xs text-ink hover:border-brand disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <ImagePlus className="h-3.5 w-3.5" aria-hidden />}
          {busy ? "上传中…" : `上传截图（${items.length}/6）`}
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(event) => void handleFiles(event.target.files)}
        />
        <span className="text-[11px] text-muted">也可以把图片地址粘贴到下方文本框（每行一个）</span>
      </div>
      <textarea
        aria-label="截图地址列表"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        rows={2}
        placeholder="https://example.com/screenshot-1.png"
        className="mt-2 w-full resize-y rounded-[10px] border border-hair bg-night/60 px-3 py-2 text-xs text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
      />
      {items.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {items.map((src) => (
            <div key={src} className="relative">
              <img
                src={src}
                alt="截图预览"
                width={128}
                height={72}
                className="h-16 w-28 rounded-md border border-hair object-cover"
              />
              <button
                type="button"
                onClick={() => setItems(items.filter((item) => item !== src))}
                aria-label="移除该截图"
                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-danger text-white"
              >
                <X className="h-3 w-3" aria-hidden />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {error ? <p className="mt-1.5 text-[11px] text-danger">{error}</p> : null}
    </div>
  );
}
