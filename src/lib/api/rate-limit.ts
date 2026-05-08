import "server-only";
import type { NextRequest } from "next/server";

const WINDOW_MS = 60 * 1000;

type RateLimitConfig = {
  maxRequests: number;
  prefix?: string;
};

type RateLimitResult = {
  success: boolean;
  remaining: number;
  resetAt: number;
};

const memoryStore = new Map<string, { count: number; resetAt: number }>();

function checkMemory(key: string, maxRequests: number): RateLimitResult {
  const now = Date.now();
  const record = memoryStore.get(key);

  if (!record || now > record.resetAt) {
    const resetAt = now + WINDOW_MS;
    memoryStore.set(key, { count: 1, resetAt });
    return { success: true, remaining: maxRequests - 1, resetAt };
  }

  if (record.count >= maxRequests) {
    return { success: false, remaining: 0, resetAt: record.resetAt };
  }

  record.count++;
  return { success: true, remaining: maxRequests - record.count, resetAt: record.resetAt };
}

async function checkUpstash(
  key: string,
  maxRequests: number,
  url: string,
  token: string,
): Promise<RateLimitResult> {
  const resetAt = Date.now() + WINDOW_MS;
  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCR", key],
        ["PEXPIRE", key, String(WINDOW_MS)],
      ]),
    });
    if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
    const data = (await res.json()) as Array<{ result: number }>;
    const count = data[0]?.result ?? 0;
    return count > maxRequests
      ? { success: false, remaining: 0, resetAt }
      : { success: true, remaining: maxRequests - count, resetAt };
  } catch {
    return checkMemory(key, maxRequests);
  }
}

export function getClientIp(request: NextRequest): string {
  const xff = request.headers.get("x-forwarded-for");
  return xff?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

export async function checkRateLimit(
  ip: string,
  config: RateLimitConfig,
): Promise<RateLimitResult> {
  const prefix = config.prefix ?? "ratelimit";
  const key = `${prefix}:${ip}`;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return checkUpstash(key, config.maxRequests, url, token);
  }
  return checkMemory(key, config.maxRequests);
}
