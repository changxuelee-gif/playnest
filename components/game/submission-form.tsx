"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertCircle, Save, Send } from "lucide-react";
import { saveGameAction } from "@/lib/actions/submissions";
import { useActionForm } from "@/lib/forms/use-action-form";
import { Field, FieldError, Hint, Input, Label, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { CoverUpload, ScreenshotsField } from "@/components/game/image-upload";

type CategoryOption = { id: string; name: string };

const FIELD_LABELS: Record<string, string> = {
  title: "游戏名称",
  summary: "一句话简介",
  description: "详细说明",
  categoryId: "分类",
  tags: "标签",
  coverUrl: "封面图",
  screenshotUrls: "游戏截图",
  playUrl: "游戏网址",
  sourceName: "来源名称",
  sourceUrl: "来源主页",
  developer: "开发商 / 作者",
  version: "版本号",
  rightsConfirmed: "版权与合规",
};

export type SubmissionDefaults = {
  id?: string;
  title?: string;
  summary?: string;
  description?: string;
  categoryId?: string;
  tags?: string;
  coverUrl?: string;
  screenshotUrls?: string;
  playUrl?: string;
  sourceName?: string;
  sourceUrl?: string;
  developer?: string;
  version?: string;
  rightsConfirmed?: boolean;
  status?: string;
};

export function SubmissionForm({
  categories,
  defaults = {},
}: {
  categories: CategoryOption[];
  defaults?: SubmissionDefaults;
}) {
  const { state, pending, onSubmit } = useActionForm(saveGameAction);

  // 校验失败时滚动并聚焦到第一个出错字段，避免用户只看到一句「请检查表单」
  useEffect(() => {
    if (!state.fields) return;
    const first = Object.keys(state.fields)[0];
    const el = first ? document.getElementById(first) : null;
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    if (el instanceof HTMLElement) el.focus({ preventScroll: true });
  }, [state]);

  const fieldErrorList = state.fields
    ? Object.entries(state.fields).map(([key, message]) => ({
        key: key,
        label: FIELD_LABELS[key] || key,
        message: message,
      }))
    : [];

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {defaults.id ? <input type="hidden" name="id" value={defaults.id} /> : null}

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <div className="space-y-1">
            <p className="font-medium">{state.error}</p>
            {fieldErrorList.length ? (
              <ul className="list-inside list-disc space-y-0.5 text-danger/90">
                {fieldErrorList.map((item) => (
                  <li key={item.key}>
                    {item.label}：{item.message}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
      {state.ok && state.message ? (
        <div role="status" className="rounded-xl border border-ok/40 bg-ok/10 px-3.5 py-2.5 text-xs text-ok">
          {state.message}
        </div>
      ) : null}

      <section className="card-surface p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-bold text-ink">基本信息</h2>
        <Field>
          <Label htmlFor="title" required hint="2–60 个字符">
            游戏名称
          </Label>
          <Input
            id="title"
            name="title"
            required
            maxLength={60}
            defaultValue={defaults.title}
            placeholder="例如：像素跳跳乐"
            invalid={Boolean(state.fields?.title)}
          />
          <FieldError message={state.fields?.title} />
        </Field>

        <Field>
          <Label htmlFor="summary" hint="最多 140 字，展示在卡片上">
            一句话简介
          </Label>
          <Input
            id="summary"
            name="summary"
            maxLength={140}
            defaultValue={defaults.summary}
            placeholder="例如：用方向键跳跃收集星星的休闲小游戏"
            invalid={Boolean(state.fields?.summary)}
          />
          <FieldError message={state.fields?.summary} />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field>
            <Label htmlFor="categoryId" required>
              分类
            </Label>
            <Select
              id="categoryId"
              name="categoryId"
              required
              defaultValue={defaults.categoryId ?? ""}
              invalid={Boolean(state.fields?.categoryId)}
            >
              <option value="">请选择分类</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
            <FieldError message={state.fields?.categoryId} />
          </Field>
          <Field>
            <Label htmlFor="tags" hint="逗号分隔，最多 8 个">
              标签
            </Label>
            <Input
              id="tags"
              name="tags"
              maxLength={120}
              defaultValue={defaults.tags}
              placeholder="像素, 休闲, 跳跃"
            />
          </Field>
        </div>

        <Field>
          <Label htmlFor="description" hint="最多 4000 字">
            详细说明
          </Label>
          <Textarea
            id="description"
            name="description"
            rows={5}
            maxLength={4000}
            defaultValue={defaults.description}
            placeholder="玩法介绍、操作方式、预计时长等"
            invalid={Boolean(state.fields?.description)}
          />
          <FieldError message={state.fields?.description} />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field>
            <Label htmlFor="developer">开发商 / 作者</Label>
            <Input id="developer" name="developer" maxLength={60} defaultValue={defaults.developer} />
          </Field>
          <Field>
            <Label htmlFor="version">版本号</Label>
            <Input id="version" name="version" maxLength={24} defaultValue={defaults.version} placeholder="例如 v1.2" />
          </Field>
        </div>
      </section>

      <section className="card-surface p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-bold text-ink">游戏地址与来源</h2>
        <Field>
          <Label htmlFor="playUrl" required hint="必须是 https 网页地址">
            游戏网址（iframe 加载）
          </Label>
          <Input
            id="playUrl"
            name="playUrl"
            type="url"
            required
            defaultValue={defaults.playUrl}
            placeholder="https://your-game.example.com"
            invalid={Boolean(state.fields?.playUrl)}
          />
          <FieldError message={state.fields?.playUrl} />
          <Hint>
            仅支持 http/https，禁止内网 IP、localhost 与带用户名密码的链接。平台不会托管你的游戏文件。
          </Hint>
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field>
            <Label htmlFor="sourceName">来源名称</Label>
            <Input
              id="sourceName"
              name="sourceName"
              maxLength={60}
              defaultValue={defaults.sourceName}
              placeholder="例如 itch.io / 自建站"
            />
          </Field>
          <Field>
            <Label htmlFor="sourceUrl">来源主页</Label>
            <Input
              id="sourceUrl"
              name="sourceUrl"
              type="url"
              defaultValue={defaults.sourceUrl}
              placeholder="https://…"
              invalid={Boolean(state.fields?.sourceUrl)}
            />
            <FieldError message={state.fields?.sourceUrl} />
          </Field>
        </div>
      </section>

      <section className="card-surface p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-bold text-ink">封面与截图</h2>
        <Field>
          <Label htmlFor="coverUrl" hint="16:9 最佳">
            封面图
          </Label>
          <CoverUpload name="coverUrl" defaultValue={defaults.coverUrl} />
        </Field>
        <Field>
          <p className="mb-1.5 text-sm font-medium text-ink">游戏截图</p>
          <ScreenshotsField name="screenshotUrls" defaultValue={defaults.screenshotUrls} />
        </Field>
      </section>

      <section className="card-surface p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-bold text-ink">版权与合规</h2>
        <label htmlFor="rightsConfirmed" className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted">
          <input
            id="rightsConfirmed"
            name="rightsConfirmed"
            type="checkbox"
            defaultChecked={defaults.rightsConfirmed}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-hair accent-[#7C5CFC]"
          />
          <span>
            我确认本人是该游戏的作者，或已获得著作权人的明确授权；游戏不包含违法、色情、赌博、恶意代码等内容。
            我理解平台仅提供索引与试玩入口，第三方游戏版权归原作者所有，并同意
            <Link href="/terms" className="mx-1 text-aqua hover:underline">
              用户协议
            </Link>
            与
            <Link href="/about" className="mx-1 text-aqua hover:underline">
              收录标准
            </Link>
            。
          </span>
        </label>
        <FieldError message={state.fields?.rightsConfirmed} />

        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="submit" name="intent" value="draft" variant="secondary" disabled={pending}>
            <Save className="h-4 w-4" aria-hidden />
            保存草稿
          </Button>
          <Button type="submit" name="intent" value="submit" disabled={pending}>
            <Send className="h-4 w-4" aria-hidden />
            {pending ? "提交中…" : "提交审核"}
          </Button>
        </div>
        <p className="mt-2 text-[11px] text-muted">
          提交后会进行 URL 安全检测与嵌入检测，并进入管理员审核队列。驳回后可修改并重新提交。
        </p>
      </section>
    </form>
  );
}
