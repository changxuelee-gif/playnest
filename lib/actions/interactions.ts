"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { resolveActor } from "@/lib/auth/anon";
import { getCurrentUser } from "@/lib/auth/session";
import { commentSchema, ratingSchema, reportSchema } from "@/lib/validation/schemas";
import { filterContent, sanitizeText } from "@/lib/security/content";
import { rateLimit } from "@/lib/security/rate-limit";
import type { ActionState } from "@/lib/actions/types";

export async function rateGameAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = ratingSchema.safeParse({
    gameId: formData.get("gameId"),
    score: formData.get("score"),
  });
  if (!parsed.success) return { error: "评分需为 1–5 星" };

  const actor = await resolveActor();
  const limit = rateLimit(`rate:${actor.userId ?? actor.anonymousKey}`, 30, 10 * 60 * 1000);
  if (!limit.ok) return { error: `操作过于频繁，请 ${limit.retryAfter} 秒后再试` };

  const game = await prisma.game.findFirst({
    where: { id: parsed.data.gameId, status: "approved" },
    select: { id: true, slug: true },
  });
  if (!game) return { error: "游戏不存在或未上架" };

  if (actor.userId) {
    await prisma.review.upsert({
      where: { gameId_userId: { gameId: game.id, userId: actor.userId } },
      create: { gameId: game.id, userId: actor.userId, score: parsed.data.score },
      update: { score: parsed.data.score },
    });
  } else {
    await prisma.review.upsert({
      where: { gameId_anonymousKey: { gameId: game.id, anonymousKey: actor.anonymousKey! } },
      create: { gameId: game.id, anonymousKey: actor.anonymousKey, score: parsed.data.score },
      update: { score: parsed.data.score },
    });
  }

  revalidatePath(`/games/${game.slug}`);
  revalidatePath("/rankings");
  return { ok: true, message: `已提交 ${parsed.data.score} 星评分` };
}

export async function clearRatingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gameId = String(formData.get("gameId") || "");
  const actor = await resolveActor();
  if (!actor.userId && !actor.anonymousKey) return { error: "无法识别身份" };

  const game = await prisma.game.findFirst({
    where: { id: gameId, status: "approved" },
    select: { id: true, slug: true },
  });
  if (!game) return { error: "游戏不存在" };

  await prisma.review.deleteMany({
    where: actor.userId
      ? { gameId: game.id, userId: actor.userId }
      : { gameId: game.id, anonymousKey: actor.anonymousKey },
  });

  revalidatePath(`/games/${game.slug}`);
  return { ok: true, message: "已取消评分" };
}

export async function toggleFavoriteAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gameId = String(formData.get("gameId") || "");
  const actor = await resolveActor();
  const game = await prisma.game.findFirst({
    where: { id: gameId, status: "approved" },
    select: { id: true, slug: true },
  });
  if (!game) return { error: "游戏不存在或未上架" };

  const where = actor.userId
    ? { gameId: game.id, userId: actor.userId }
    : { gameId: game.id, anonymousKey: actor.anonymousKey! };

  const existing = await prisma.favorite.findFirst({ where });
  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    revalidatePath(`/games/${game.slug}`);
    revalidatePath("/favorites");
    return { ok: true, message: "已取消收藏" };
  }

  await prisma.favorite.create({
    data: {
      gameId: game.id,
      userId: actor.userId,
      anonymousKey: actor.userId ? null : actor.anonymousKey,
    },
  });
  revalidatePath(`/games/${game.slug}`);
  revalidatePath("/favorites");
  return { ok: true, message: "已加入收藏" };
}

export async function addCommentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = commentSchema.safeParse({
    gameId: formData.get("gameId"),
    anonymousName: formData.get("anonymousName") || "游客",
    content: formData.get("content"),
  });
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first?.message ?? "评论内容不合法", fields: { content: first?.message ?? "" } };
  }

  const actor = await resolveActor();
  const limit = rateLimit(`comment:${actor.userId ?? actor.anonymousKey}`, 6, 10 * 60 * 1000);
  if (!limit.ok) return { error: `评论过于频繁，请 ${limit.retryAfter} 秒后再试` };

  const game = await prisma.game.findFirst({
    where: { id: parsed.data.gameId, status: "approved" },
    select: { id: true, slug: true },
  });
  if (!game) return { error: "游戏不存在或未上架" };

  const { text } = filterContent(sanitizeText(parsed.data.content));
  const name = sanitizeText(parsed.data.anonymousName || "游客").slice(0, 20) || "游客";

  await prisma.comment.create({
    data: {
      gameId: game.id,
      userId: actor.userId,
      anonymousName: actor.user?.displayName || name,
      content: text,
      status: "visible",
    },
  });

  revalidatePath(`/games/${game.slug}`);
  revalidatePath("/admin/comments");
  return { ok: true, message: "评论已发布" };
}

export async function reportAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = reportSchema.safeParse({
    targetType: formData.get("targetType"),
    targetId: formData.get("targetId"),
    reason: formData.get("reason"),
    detail: formData.get("detail") || "",
  });
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first?.message ?? "请填写举报信息" };
  }

  const actor = await resolveActor();
  const limit = rateLimit(`report:${actor.userId ?? actor.anonymousKey}`, 5, 30 * 60 * 1000);
  if (!limit.ok) return { error: `举报提交过于频繁，请 ${limit.retryAfter} 秒后再试` };

  if (parsed.data.targetType === "game") {
    const game = await prisma.game.findUnique({ where: { id: parsed.data.targetId } });
    if (!game) return { error: "举报对象不存在" };
  } else {
    const comment = await prisma.comment.findUnique({ where: { id: parsed.data.targetId } });
    if (!comment) return { error: "举报对象不存在" };
  }

  const duplicate = await prisma.report.findFirst({
    where: {
      targetType: parsed.data.targetType,
      targetId: parsed.data.targetId,
      status: "open",
      ...(actor.userId ? { reporterId: actor.userId } : { anonymousKey: actor.anonymousKey }),
    },
  });
  if (duplicate) return { error: "你已提交过举报，管理员正在处理中" };

  await prisma.report.create({
    data: {
      reporterId: actor.userId,
      anonymousKey: actor.userId ? null : actor.anonymousKey,
      targetType: parsed.data.targetType,
      targetId: parsed.data.targetId,
      reason: sanitizeText(parsed.data.reason),
      detail: sanitizeText(parsed.data.detail || ""),
    },
  });

  revalidatePath("/admin/reports");
  return { ok: true, message: "举报已提交，管理员会尽快核实" };
}
