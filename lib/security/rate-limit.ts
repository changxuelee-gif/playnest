type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/**
 * 进程内滑动窗口限流。单实例部署足够，多实例需替换为共享存储。
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }
  if (bucket.count >= limit) {
    return { ok: false, remaining: 0, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { ok: true, remaining: limit - bucket.count, retryAfter: 0 };
}

/** 定期清理过期桶，避免长时间运行内存膨胀 */
if (!(globalThis as { __pnRateCleaner?: boolean }).__pnRateCleaner) {
  (globalThis as { __pnRateCleaner?: boolean }).__pnRateCleaner = true;
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }, 60_000);
  if (typeof timer.unref === "function") timer.unref();
}
