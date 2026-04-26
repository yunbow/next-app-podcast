import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Rate limit middleware (Edge Runtime 対応)
 *
 * Upstash Redis REST API を fetch 直叩きで呼ぶことで、
 * `@upstash/redis` npm パッケージ無しでも動作する。
 * Upstash 未設定時（dev 等）は自動でメモリフォールバック。
 *
 * Edge Runtime 制約:
 *   - node:* API 使用不可（AsyncLocalStorage 等）
 *   - @/lib/config/env は `import "server-only"` のため import 不可 → process.env 直読み
 *   - native Node 依存 (pino 等) 使用不可 → logging は console
 *
 * 設計メモ:
 *   - 異なる Edge worker インスタンス間でメモリストアは共有されないため、
 *     dev では unreliable だが production では必ず Upstash 経由になるようにする。
 *   - /api/health は rate limit 対象外（readiness probe が 429 を食わないように）。
 */

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 分
const RATE_LIMIT_MAX_REQUESTS = 100;

// Edge worker の lifetime 内でのみ有効なメモリストア（本番では実質 Upstash 一択）。
const memoryStore = new Map<string, { count: number; resetAt: number }>();

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
};

function checkMemory(key: string): RateLimitResult {
  const now = Date.now();
  const record = memoryStore.get(key);

  if (!record || now > record.resetAt) {
    const resetAt = now + RATE_LIMIT_WINDOW_MS;
    memoryStore.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetAt };
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetAt: record.resetAt };
  }

  record.count++;
  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX_REQUESTS - record.count,
    resetAt: record.resetAt,
  };
}

/**
 * Upstash Redis REST Pipeline API で INCR + PEXPIRE を一括実行。
 * `@upstash/redis` に相当する処理を fetch だけで完結させる。
 */
async function checkUpstash(
  key: string,
  url: string,
  token: string,
): Promise<RateLimitResult> {
  const redisKey = `ratelimit:podcast:${key}`;
  const resetAt = Date.now() + RATE_LIMIT_WINDOW_MS;
  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["PEXPIRE", redisKey, String(RATE_LIMIT_WINDOW_MS)],
      ]),
      cache: "no-store",
      // Edge worker が 1 秒以内に応答しない Upstash をフォールバックさせる。
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
    const data = (await res.json()) as Array<{ result: number }>;
    const count = data[0]?.result ?? 0;
    if (count > RATE_LIMIT_MAX_REQUESTS) {
      return { allowed: false, remaining: 0, resetAt };
    }
    return {
      allowed: true,
      remaining: RATE_LIMIT_MAX_REQUESTS - count,
      resetAt,
    };
  } catch (error) {
    // Upstash 障害時はメモリフォールバック。完全遮断より degraded 優先。
    // Edge: console しか使えないので JSON で構造化。
    // eslint-disable-next-line no-console
    console.error(
      JSON.stringify({
        level: "error",
        message: "Upstash rate-limit failed, falling back to memory",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return checkMemory(key);
  }
}

async function checkRateLimit(key: string): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return checkUpstash(key, url, token);
  }
  return checkMemory(key);
}

function getRateLimitKey(request: NextRequest): string {
  // x-forwarded-for は複数値で来る可能性があるが、middleware 上で証跡目的なので
  // 先頭の 1 個だけを採用（split しないで丸ごと key に使うと、中間 proxy の数で
  // カウンタがぶれて不正確になる）。
  const xff = request.headers.get("x-forwarded-for");
  const ip =
    xff?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  return `rate-limit:${ip}`;
}

export async function middleware(request: NextRequest) {
  // Trace ID（Request ID）の生成と伝搬
  const requestId =
    request.headers.get("x-request-id") || crypto.randomUUID();

  // /api/health は rate limit 対象外。readiness probe が 429 で落ちるのを防ぐ。
  const isApiRoute = request.nextUrl.pathname.startsWith("/api/");
  const isHealthCheck = request.nextUrl.pathname === "/api/health";

  if (isApiRoute && !isHealthCheck) {
    const rateLimitKey = getRateLimitKey(request);
    const { allowed, remaining, resetAt } = await checkRateLimit(rateLimitKey);

    if (!allowed) {
      return NextResponse.json(
        {
          error: "Too Many Requests",
          message: "レート制限を超えました。しばらく待ってから再試行してください。",
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": RATE_LIMIT_MAX_REQUESTS.toString(),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": resetAt.toString(),
            "Retry-After": "60",
            "X-Request-ID": requestId,
          },
        },
      );
    }

    const response = NextResponse.next();
    response.headers.set("X-Request-ID", requestId);
    response.headers.set(
      "X-RateLimit-Limit",
      RATE_LIMIT_MAX_REQUESTS.toString(),
    );
    response.headers.set("X-RateLimit-Remaining", remaining.toString());
    return response;
  }

  // 通常のリクエストにも Request ID を付与
  const response = NextResponse.next();
  response.headers.set("X-Request-ID", requestId);
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
