"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import { loginSchema, registerSchema, flattenErrors } from "@/lib/validation/schemas";
import { rateLimit } from "@/lib/security/rate-limit";
import type { ActionState } from "@/lib/actions/types";

async function clientKey(prefix: string) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") || "local").split(",")[0].trim();
  return `${prefix}:${ip}`;
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const limit = rateLimit(await clientKey("register"), 5, 10 * 60 * 1000);
  if (!limit.ok) return { error: `注册过于频繁，请 ${limit.retryAfter} 秒后再试` };

  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    displayName: formData.get("displayName"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { error: "请检查表单", fields: flattenErrors(parsed.error) };

  const { email, displayName, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "该邮箱已注册，请直接登录", fields: { email: "该邮箱已注册" } };
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, displayName, passwordHash, role: "user" },
  });

  await createSession(user.id);
  redirect("/account/submissions");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const limit = rateLimit(await clientKey("login"), 8, 5 * 60 * 1000);
  if (!limit.ok) return { error: `登录尝试过多，请 ${limit.retryAfter} 秒后再试` };

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "请检查表单", fields: flattenErrors(parsed.error) };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { error: "邮箱或密码不正确" };
  }
  if (user.status !== "active") {
    return { error: "该账号已被禁用，请联系管理员" };
  }

  await createSession(user.id);
  const next = String(formData.get("next") || "");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account/submissions";
  redirect(safeNext);
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
