import "server-only";
import { createHash } from "node:crypto";

// In-memory limiter (per serverless instance) + DB check by salted hash (see API route).
const hits = new Map<string, number[]>();

export function clientHash(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const ua = req.headers.get("user-agent") || "";
  const salt = process.env.FEEDBACK_SALT || "bilim-galaktikasy-2026";
  return createHash("sha256").update(`${salt}|${ip}|${ua}`).digest("hex");
}

/** max 1 submission per 20 s and 8 per hour from the same client */
export function memoryLimited(key: string) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < 3600_000);
  if (arr.length && now - arr[arr.length - 1] < 20_000) return true;
  if (arr.length >= 8) return true;
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return false;
}
