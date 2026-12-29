/** Small in-memory sliding-window limiter; enough for one server process. */
export function createLimiter() {
  const buckets = new Map<string, number[]>();
  const sweep = setInterval(() => {
    for (const [key, hits] of buckets) if (hits.every((t) => t < Date.now())) buckets.delete(key);
  }, 60_000);
  sweep.unref();

  /** Returns 0 when allowed, otherwise the seconds to wait. */
  return (key: string, limit: number, windowMs: number): number => {
    const now = Date.now();
    // Each hit is stored as the moment it expires.
    const hits = (buckets.get(key) ?? []).filter((t) => t > now);
    const first = hits[0];
    if (hits.length >= limit && first) return Math.ceil((first - now) / 1000);
    hits.push(now + windowMs);
    buckets.set(key, hits);
    return 0;
  };
}
export type Limiter = ReturnType<typeof createLimiter>;
