import crypto from "node:crypto";

// Simple in-memory sliding-window limiter. One PM2 process is enough for this site;
// if you scale to a cluster, move this to SQLite or Redis.
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) {
    hits.set(key, arr);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - arr[0])) / 1000) };
  }
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return { ok: true, retryAfter: 0 };
}

export function clientIp(req: Request) {
  // Nginx sets X-Real-IP; fall back to the first X-Forwarded-For hop.
  return req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/** Store only a salted hash of the IP, never the IP itself. */
export function hashIp(ip: string) {
  return crypto.createHash("sha256").update(`${process.env.IP_SALT ?? "aliaziz"}:${ip}`).digest("hex").slice(0, 16);
}
