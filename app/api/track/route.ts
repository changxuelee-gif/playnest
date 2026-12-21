import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { peekAnonKey } from "@/lib/auth/anon";
import { trackEvent } from "@/lib/analytics";
import { assertSameOrigin } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: { code: "CSRF", message: "来源校验失败" } }, { status: 403 });
  }

  let payload: { slug?: string; kind?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "BAD_REQUEST", message: "请求体无效" } }, { status: 400 });
  }

  const slug = String(payload.slug || "").slice(0, 80);
  const kind = payload.kind === "view" ? "view" : "play";
  if (!slug) {
    return NextResponse.json({ error: { code: "BAD_REQUEST", message: "缺少游戏标识" } }, { status: 400 });
  }

  const anonKey = await peekAnonKey();
  const sessionKey = anonKey ?? "unknown-session";
  const limit = rateLimit(`track:${sessionKey}`, 120, 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: { code: "RATE_LIMITED", message: "请求过于频繁" } }, { status: 429 });
  }

  const game = await prisma.game.findFirst({
    where: { slug, status: "approved" },
    select: { id: true },
  });
  if (!game) {
    return NextResponse.json({ error: { code: "NOT_FOUND", message: "游戏不存在" } }, { status: 404 });
  }

  const result = await trackEvent(game.id, sessionKey, kind);
  return NextResponse.json({ data: { counted: result.counted } });
}
