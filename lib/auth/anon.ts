import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth/session";

export const ANON_COOKIE = "pn_anon";

/** 只读：不会在渲染期写 Cookie */
export async function peekAnonKey(): Promise<string | null> {
  const jar = await cookies();
  const raw = jar.get(ANON_COOKIE)?.value;
  return raw ? hashToken(raw) : null;
}

/** 读取或创建匿名标识（仅可在 Server Action / Route Handler 中调用） */
export async function ensureAnonKey(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(ANON_COOKIE)?.value;
  if (existing) return hashToken(existing);
  const raw = crypto.randomBytes(18).toString("base64url");
  jar.set(ANON_COOKIE, raw, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return hashToken(raw);
}

function hashToken(raw: string) {
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 48);
}

/** 互动主体：登录用户优先，否则匿名 Key */
export async function resolveActor() {
  const user = await getCurrentUser();
  if (user) return { userId: user.id as string | null, anonymousKey: null as string | null, user };
  const anonymousKey = await ensureAnonKey();
  return { userId: null as string | null, anonymousKey, user: null };
}

/** 只读主体（页面渲染用） */
export async function peekActor() {
  const user = await getCurrentUser();
  if (user) return { userId: user.id as string | null, anonymousKey: null as string | null, user };
  return { userId: null as string | null, anonymousKey: await peekAnonKey(), user: null };
}
