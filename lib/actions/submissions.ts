"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { gameDraftSchema, gameSubmitSchema, flattenErrors } from "@/lib/validation/schemas";
import { checkExternalUrl, probeEmbeddability } from "@/lib/security/url";
import { sanitizeText } from "@/lib/security/content";
import { slugify } from "@/lib/utils";
import { uniqueSlug } from "@/lib/games";
import { rateLimit } from "@/lib/security/rate-limit";
import type { ActionState } from "@/lib/actions/types";

function normalizeScreenshots(raw: string) {
  const lines = raw
    .split(/[\n,]/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 6);
  const valid: string[] = [];
  for (const line of lines) {
    if (line.startsWith("/api/uploads/")) {
      valid.push(line);
      continue;
    }
    try {
      const url = new URL(line);
      if (url.protocol === "http:" || url.protocol === "https:") valid.push(url.toString());
    } catch {
      /* 忽略非法行 */
    }
  }
  return JSON.stringify(valid);
}

function normalizeTags(raw: string) {
  const tags = raw
    .split(/[,，\s]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);
  return Array.from(new Set(tags)).slice(0, 8).join(",");
}

export async function saveGameAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "请先登录后再投稿" };

  const intent = formData.get("intent") === "submit" ? "submit" : "draft";
  const id = String(formData.get("id") || "").trim() || undefined;

  // 草稿保存/编辑与正式提交分开限流：反复保存草稿不应消耗提交配额
  const limitKey = intent === "submit" ? `submit:${user.id}` : `draft:${user.id}`;
  const limit = rateLimit(limitKey, intent === "submit" ? 12 : 120, 10 * 60 * 1000);
  if (!limit.ok) return { error: `提交过于频繁，请 ${limit.retryAfter} 秒后再试` };

  const payload = {
    id,
    title: String(formData.get("title") || ""),
    summary: String(formData.get("summary") || ""),
    description: String(formData.get("description") || ""),
    categoryId: String(formData.get("categoryId") || ""),
    tags: String(formData.get("tags") || ""),
    coverUrl: String(formData.get("coverUrl") || ""),
    screenshotUrls: String(formData.get("screenshotUrls") || ""),
    playUrl: String(formData.get("playUrl") || ""),
    sourceName: String(formData.get("sourceName") || ""),
    sourceUrl: String(formData.get("sourceUrl") || ""),
    developer: String(formData.get("developer") || ""),
    version: String(formData.get("version") || ""),
    rightsConfirmed: formData.get("rightsConfirmed") === "on",
  };

  const schema = intent === "submit" ? gameSubmitSchema : gameDraftSchema;
  const values: Record<string, string> = {
    title: payload.title,
    summary: payload.summary,
    description: payload.description,
    categoryId: payload.categoryId,
    tags: payload.tags,
    coverUrl: payload.coverUrl,
    screenshotUrls: payload.screenshotUrls,
    playUrl: payload.playUrl,
    sourceName: payload.sourceName,
    sourceUrl: payload.sourceUrl,
    developer: payload.developer,
    version: payload.version,
  };
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return { error: "请检查表单", fields: flattenErrors(parsed.error), values };
  }
  const data = parsed.data;

  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) return { error: "分类不存在，请重新选择", fields: { categoryId: "请选择有效分类" }, values };

  let existing: import("@prisma/client").Game | null = null;
  if (id) {
    existing = await prisma.game.findUnique({ where: { id } });
    if (!existing) return { error: "投稿不存在" };
    if (existing.authorId !== user.id && user.role !== "admin") {
      return { error: "无权修改他人的投稿" };
    }
    if (["approved", "removed"].includes(existing.status) && user.role !== "admin") {
      return { error: "已上架或已下架的游戏无法自行修改，请联系管理员" };
    }
  }

  let embedStatus = existing?.embedStatus ?? "unknown";
  let embedDetail = existing?.embedDetail ?? "";
  let embedCheckedAt = existing?.embedCheckedAt ?? null;

  if (intent === "submit" || data.playUrl !== existing?.playUrl) {
    const safe = await checkExternalUrl(data.playUrl);
    if (!safe.ok) {
      return { error: safe.reason, fields: { playUrl: safe.reason }, values };
    }
    const probe = await probeEmbeddability(safe.url.toString());
    embedStatus = probe.status;
    embedDetail = `${probe.detail}${probe.httpStatus ? `（HTTP ${probe.httpStatus}）` : ""}`;
    embedCheckedAt = new Date();
  }

  const baseSlug = slugify(data.title);
  const slug = existing
    ? existing.slug
    : await uniqueSlug(baseSlug || `game-${crypto.randomBytes(3).toString("hex")}`);

  const record = {
    title: sanitizeText(data.title),
    summary: sanitizeText(data.summary || ""),
    description: sanitizeText(data.description || ""),
    categoryId: data.categoryId,
    tags: normalizeTags(data.tags || ""),
    coverUrl: data.coverUrl || "",
    screenshotUrls: normalizeScreenshots(data.screenshotUrls || ""),
    playUrl: data.playUrl,
    sourceName: sanitizeText(data.sourceName || ""),
    sourceUrl: data.sourceUrl || "",
    developer: sanitizeText(data.developer || ""),
    version: sanitizeText(data.version || ""),
    embedStatus,
    embedDetail,
    embedCheckedAt,
    rightsConfirmed: data.rightsConfirmed,
    status: intent === "submit" ? "pending" : existing?.status === "rejected" ? "rejected" : "draft",
    rejectReason: intent === "submit" ? "" : (existing?.rejectReason ?? ""),
  };

  if (existing) {
    await prisma.game.update({ where: { id: existing.id }, data: record });
  } else {
    await prisma.game.create({ data: { ...record, slug, authorId: user.id } });
  }

  revalidatePath("/account/submissions");
  revalidatePath("/admin/games");

  if (intent === "submit") {
    redirect("/account/submissions?submitted=1");
  }
  return { ok: true, message: "草稿已保存，可稍后继续完善。", values };
}
