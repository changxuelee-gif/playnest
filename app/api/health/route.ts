import { NextResponse } from "next/server";
import { checkDatabase } from "@/lib/db";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  try {
    await checkDatabase();
    const [games, users] = await Promise.all([prisma.game.count(), prisma.user.count()]);
    return NextResponse.json(
      {
        data: {
          status: "ok",
          database: "ok",
          uptimeSeconds: Math.round(process.uptime()),
          latencyMs: Date.now() - startedAt,
          counts: { games, users },
          timestamp: new Date().toISOString(),
        },
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    console.error("[health] 数据库检查失败", error);
    return NextResponse.json(
      {
        error: {
          code: "DB_UNAVAILABLE",
          message: "数据库不可用，请检查 DATABASE_URL 与数据卷挂载",
        },
      },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
}
