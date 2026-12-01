import { prisma } from "./prisma";

interface RateLimitOptions {
  key: string;
  limit: number;
  windowSeconds: number;
}

const memoryStore = new Map<string, { count: number; resetAt: number }>();

export async function checkRateLimit({
  key,
  limit,
  windowSeconds,
}: RateLimitOptions): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowSeconds * 1000);

  try {
    const existing = await prisma.rateLimit.findUnique({ where: { key } });

    if (!existing || existing.resetAt <= now) {
      await prisma.rateLimit.upsert({
        where: { key },
        update: { count: 1, resetAt: nextReset },
        create: { key, count: 1, resetAt: nextReset },
      });
      return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
    }

    if (existing.count >= limit) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((existing.resetAt.getTime() - now.getTime()) / 1000)
      );
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    const updated = await prisma.rateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });

    return {
      allowed: true,
      remaining: Math.max(0, limit - updated.count),
      retryAfterSeconds: 0,
    };
  } catch {
    const nowMs = Date.now();
    const mem = memoryStore.get(key);
    if (!mem || mem.resetAt <= nowMs) {
      memoryStore.set(key, { count: 1, resetAt: nowMs + windowSeconds * 1000 });
      return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
    }
    if (mem.count >= limit) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((mem.resetAt - nowMs) / 1000)),
      };
    }
    mem.count += 1;
    return { allowed: true, remaining: Math.max(0, limit - mem.count), retryAfterSeconds: 0 };
  }
}
