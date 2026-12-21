import "server-only";
import { APP_URL } from "@/lib/config";

/**
 * 写操作同源校验。Server Actions 由 Next 内置来源校验，
 * 该函数用于 Route Handler 的额外校验。
 */
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // 同源表单/服务端调用可能不带 Origin
  try {
    const originHost = new URL(origin).host;
    const requestHost = new URL(request.url).host;
    const appHost = new URL(APP_URL).host;
    return originHost === requestHost || originHost === appHost;
  } catch {
    return false;
  }
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}
