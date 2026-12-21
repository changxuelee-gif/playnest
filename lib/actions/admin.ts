"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { probeEmbeddability } from "@/lib/security/url";
import { sanitizeText } from "@/lib/security/content";
import { categorySchema, reviewDecisionSchema } from "@/lib/validation/schemas";
import { logAudit } from "@/lib/audit";
import type { ActionState } from "@/lib/actions/types";

async function requireAdminSession() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  return user;
}

export async function runEmbedCheckAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "需要管理员权限" };

  const gameId = String(formData.get("gameId") || "");
  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) return { error: "游戏不存在" };

  const probe = await probeEmbeddability(game.playUrl);
  await prisma.game.update({
    where: { id: game.id },
    data: {
      embedStatus: probe.status,
      embedDetail: `${probe.detail}${probe.httpStatus ? `（HTTP ${probe.httpStatus}）` : ""}`,
      embedCheckedAt: new Date(),
    },
  });
  await logAudit(admin.id, "game.embed_check", "game", game.id, {
    status: probe.status,
    detail: probe.detail,
  });

  revalidatePath(`/admin/games/${game.id}`);
  revalidatePath("/admin/games");
  return { ok: true, message: `检测完成：${probe.detail}` };
}

export async function reviewDecisionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "需要管理员权限" };

  const parsed = reviewDecisionSchema.safeParse({
    gameId: formData.get("gameId"),
    decision: formData.get("decision"),
    rejectReason: formData.get("rejectReason") || "",
    contentChecked: formData.get("contentChecked") === "on",
    screenshotChecked: formData.get("screenshotChecked") === "on",
    rightsConfirmed: formData.get("rightsConfirmed") === "on",
    securityChecked: formData.get("securityChecked") === "on",
  });
  if (!parsed.success) return { error: "参数不合法" };

  const { gameId, decision, rejectReason } = parsed.data;
  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) return { error: "游戏不存在" };

  const checklist = {
    contentChecked: parsed.data.contentChecked,
    screenshotChecked: parsed.data.screenshotChecked,
    rightsConfirmed: parsed.data.rightsConfirmed,
    securityChecked: parsed.data.securityChecked,
  };

  if (decision === "approve" || decision === "republish") {
    if (!Object.values(checklist).every(Boolean)) {
      return { error: "通过审核前必须完成四项审核确认（内容、截图、版权、安全）" };
    }
    await prisma.game.update({
      where: { id: game.id },
      data: {
        ...checklist,
        status: "approved",
        rejectReason: "",
        publishedAt: game.publishedAt ?? new Date(),
      },
    });
  } else if (decision === "reject") {
    const reason = sanitizeText(rejectReason || "");
    if (reason.length < 5) {
      return { error: "驳回必须填写至少 5 个字的原因，便于作者修改", fields: { rejectReason: "请填写驳回原因" } };
    }
    await prisma.game.update({
      where: { id: game.id },
      data: { ...checklist, status: "rejected", rejectReason: reason, featuredOrder: null },
    });
  } else {
    await prisma.game.update({
      where: { id: game.id },
      data: { status: "removed", featuredOrder: null },
    });
  }

  await logAudit(admin.id, `game.${decision}`, "game", game.id, {
    title: game.title,
    rejectReason: decision === "reject" ? rejectReason : undefined,
    checklist,
  });

  revalidatePath("/admin/games");
  revalidatePath(`/admin/games/${game.id}`);
  revalidatePath("/games");
  revalidatePath("/");
  revalidatePath(`/games/${game.slug}`);
  return { ok: true, message: "审核结果已保存" };
}

export async function moderateCommentAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "需要管理员权限" };

  const commentId = String(formData.get("commentId") || "");
  const action = String(formData.get("action") || "");
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { game: { select: { slug: true } } },
  });
  if (!comment) return { error: "评论不存在" };

  if (action === "hide") {
    await prisma.comment.update({ where: { id: commentId }, data: { status: "hidden" } });
  } else if (action === "show") {
    await prisma.comment.update({ where: { id: commentId }, data: { status: "visible" } });
  } else if (action === "delete") {
    await prisma.comment.delete({ where: { id: commentId } });
  } else {
    return { error: "不支持的操作" };
  }

  await logAudit(admin.id, `comment.${action}`, "comment", commentId, {
    gameId: comment.gameId,
    excerpt: comment.content.slice(0, 40),
  });

  revalidatePath("/admin/comments");
  revalidatePath(`/games/${comment.game.slug}`);
  return { ok: true, message: "评论状态已更新" };
}

export async function handleReportAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "需要管理员权限" };

  const reportId = String(formData.get("reportId") || "");
  const decision = String(formData.get("decision") || "");
  const note = sanitizeText(String(formData.get("handleNote") || "")).slice(0, 300);
  const followUp = String(formData.get("followUp") || "none");

  if (!["resolve", "dismiss"].includes(decision)) return { error: "请选择处理结果" };
  if (decision === "resolve" && note.length < 2) return { error: "标记已处理时请填写处理备注" };

  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report) return { error: "举报不存在" };

  let followUpNote = "";
  if (followUp === "hide_comment" && report.targetType === "comment") {
    const comment = await prisma.comment.update({
      where: { id: report.targetId },
      data: { status: "hidden" },
      include: { game: { select: { slug: true } } },
    });
    followUpNote = "；已隐藏被举报评论";
    revalidatePath(`/games/${comment.game.slug}`);
  }
  if (followUp === "remove_game") {
    const gameId = report.targetType === "game" ? report.targetId : null;
    if (gameId) {
      const game = await prisma.game.update({
        where: { id: gameId },
        data: { status: "removed", featuredOrder: null },
      });
      followUpNote = "；已下架被举报游戏";
      revalidatePath(`/games/${game.slug}`);
    }
  }

  await prisma.report.update({
    where: { id: report.id },
    data: {
      status: decision === "resolve" ? "resolved" : "dismissed",
      handleNote: `${note}${followUpNote}`.slice(0, 400),
      handledAt: new Date(),
    },
  });

  await logAudit(admin.id, `report.${decision}`, "report", report.id, {
    targetType: report.targetType,
    targetId: report.targetId,
    note,
    followUp,
  });

  revalidatePath("/admin/reports");
  revalidatePath("/admin/games");
  return { ok: true, message: "举报已处理" };
}

export async function updateUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "需要管理员权限" };

  const userId = String(formData.get("userId") || "");
  const action = String(formData.get("action") || "");
  if (!userId) return { error: "缺少用户 ID" };
  if (userId === admin.id) return { error: "不能修改自己的角色或状态" };

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { error: "用户不存在" };

  const data =
    action === "promote"
      ? { role: "admin" }
      : action === "demote"
        ? { role: "user" }
        : action === "disable"
          ? { status: "disabled" }
          : action === "enable"
            ? { status: "active" }
            : null;

  if (!data) return { error: "不支持的操作" };

  await prisma.user.update({ where: { id: userId }, data });
  if (action === "disable") {
    await prisma.session.deleteMany({ where: { userId } });
  }

  await logAudit(admin.id, `user.${action}`, "user", userId, { email: user.email });
  revalidatePath("/admin/users");
  return { ok: true, message: "用户状态已更新" };
}

export async function saveCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "需要管理员权限" };

  const parsed = categorySchema.safeParse({
    id: String(formData.get("id") || "") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || "",
    icon: formData.get("icon") || "",
    sortOrder: formData.get("sortOrder") || 0,
  });
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first?.message ?? "分类信息不合法", fields: { [first?.path.join(".") ?? "name"]: first?.message ?? "" } };
  }

  const { id, name, slug, description, icon, sortOrder } = parsed.data;
  const duplicate = await prisma.category.findUnique({ where: { slug } });
  if (duplicate && duplicate.id !== id) {
    return { error: "slug 已被占用", fields: { slug: "slug 已被占用" } };
  }

  if (id) {
    await prisma.category.update({
      where: { id },
      data: { name: sanitizeText(name), slug, description: sanitizeText(description || ""), icon, sortOrder },
    });
  } else {
    await prisma.category.create({
      data: { name: sanitizeText(name), slug, description: sanitizeText(description || ""), icon, sortOrder },
    });
  }

  await logAudit(admin.id, id ? "category.update" : "category.create", "category", id ?? slug, { name, slug });
  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  return { ok: true, message: "分类已保存" };
}

export async function deleteCategoryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "需要管理员权限" };

  const id = String(formData.get("id") || "");
  const count = await prisma.game.count({ where: { categoryId: id } });
  if (count > 0) return { error: `该分类下还有 ${count} 个游戏，无法删除` };

  const category = await prisma.category.delete({ where: { id } });
  await logAudit(admin.id, "category.delete", "category", id, { name: category.name });
  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  return { ok: true, message: "分类已删除" };
}

export async function saveFeaturedAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "需要管理员权限" };

  const gameId = String(formData.get("gameId") || "");
  const orderRaw = String(formData.get("featuredOrder") || "");
  const order = orderRaw === "" ? null : Number(orderRaw);

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) return { error: "游戏不存在" };
  if (order !== null && game.status !== "approved") {
    return { error: "只有已上架游戏可以设为推荐" };
  }
  if (order !== null && (Number.isNaN(order) || order < 0 || order > 99)) {
    return { error: "推荐序号需为 0–99" };
  }

  await prisma.game.update({ where: { id: gameId }, data: { featuredOrder: order } });
  await logAudit(admin.id, order === null ? "game.unfeature" : "game.feature", "game", gameId, { order });
  revalidatePath("/admin/featured");
  revalidatePath("/");
  return { ok: true, message: order === null ? "已取消推荐" : `已设为推荐位 ${order}` };
}

export async function saveSettingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "需要管理员权限" };

  const key = String(formData.get("key") || "").trim();
  const value = sanitizeText(String(formData.get("value") || "")).slice(0, 300);
  if (!key) return { error: "缺少设置项" };

  await prisma.setting.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
  await logAudit(admin.id, "setting.update", "setting", key, { value });
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, message: "设置已保存" };
}
