import "server-only";
import { prisma } from "@/lib/db";

export async function logAudit(
  adminId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {},
) {
  try {
    await prisma.auditLog.create({
      data: {
        adminId,
        action,
        entityType,
        entityId,
        metadata: JSON.stringify(metadata).slice(0, 2000),
      },
    });
  } catch (error) {
    console.error("[audit] 写入审计日志失败", error);
  }
}
