import "server-only";

/**
 * Small in-memory sliding-window rate limiter.
 * Good enough for a low-traffic site; on serverless hosts each instance keeps
 * its own window, so treat it as a speed bump, not a wall.
 */
const buckets = new Map<string, number[]>();
let lastSweep = Date.now();

export function rateLimit(
  key: string,
  limit = 5,
  windowMs = 10 * 60 * 1000,
): { ok: boolean; retryAfter: number } {
  const now = Date.now();

  // Forget idle keys now and then so the map cannot grow forever.
  if (now - lastSweep > windowMs) {
    for (const [k, hits] of buckets) {
      if (hits.every((t) => now - t > windowMs)) buckets.delete(k);
    }
    lastSweep = now;
  }

  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  return { ok: true, retryAfter: 0 };
}

export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip") ?? "unknown";
}
