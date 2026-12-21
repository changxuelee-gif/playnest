import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaReady?: Promise<void>;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "production" ? ["error"] : ["warn", "error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * SQLite 生产配置：WAL + 外键 + 忙等待。
 * 幂等，进程内只执行一次。
 */
async function applyPragmas() {
  try {
    await prisma.$executeRawUnsafe("PRAGMA journal_mode = WAL");
    await prisma.$executeRawUnsafe("PRAGMA foreign_keys = ON");
    await prisma.$executeRawUnsafe("PRAGMA busy_timeout = 5000");
  } catch (error) {
    console.error("[db] 应用 SQLite PRAGMA 失败", error);
  }
}

export function ensureDbReady() {
  if (!globalForPrisma.prismaReady) {
    globalForPrisma.prismaReady = applyPragmas();
  }
  return globalForPrisma.prismaReady;
}

export async function checkDatabase() {
  await prisma.$queryRawUnsafe("SELECT 1");
  return true;
}
