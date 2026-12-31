/**
 * Fixed-window counter held in memory. Each server instance has its own, so this
 * slows down one noisy visitor; the Vercel firewall rule in the README is the real cap.
 */
export function createRateLimiter(limit: number, windowMs: number, maxKeys = 5_000) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return function allow(key: string, now = Date.now()): boolean {
    const entry = hits.get(key);
    if (entry && entry.resetAt > now) return ++entry.count <= limit;
    if (hits.size >= maxKeys) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      if (hits.size >= maxKeys) hits.clear();
    }
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  };
}
