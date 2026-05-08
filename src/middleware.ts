import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge Middleware: CSP nonce generation + rate limiting
 *
 * CSP nonce:
 *   - Generated per request to allow inline scripts only with the current nonce
 *   - Set as x-nonce request header so Next.js applies it to hydration scripts
 *   - 'unsafe-inline' removed from script-src; 'unsafe-eval' only in dev
 *
 * Rate limiting:
 *   - API routes: 100 req/min per IP (Upstash Redis → memory fallback)
 *   - /api/health exempt (readiness probes must not receive 429)
 *
 * Edge Runtime constraints:
 *   - node:* APIs unavailable → process.env direct reads, console for logging
 *   - @/lib/config/env uses `import "server-only"` → cannot import here
 */

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 100;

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
  const xff = request.headers.get("x-forwarded-for");
  const ip =
    xff?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  return `rate-limit:${ip}`;
}

function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    // 'unsafe-eval' is required only in dev for Next.js HMR
    `script-src 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self' https:",
    "media-src 'self' https:",
    "frame-ancestors 'none'",
  ].join("; ");
}

export async function middleware(request: NextRequest) {
  const requestId =
    request.headers.get("x-request-id") || crypto.randomUUID();

  // Generate a per-request nonce for CSP
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce);

  // Forward nonce and request ID to the application
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("x-request-id", requestId);

  const pathname = request.nextUrl.pathname;
  const isApiRoute = pathname.startsWith("/api/");
  const isHealthCheck = pathname === "/api/health";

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
            "Content-Security-Policy": csp,
          },
        },
      );
    }

    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    response.headers.set("X-Request-ID", requestId);
    response.headers.set("X-RateLimit-Limit", RATE_LIMIT_MAX_REQUESTS.toString());
    response.headers.set("X-RateLimit-Remaining", remaining.toString());
    response.headers.set("Content-Security-Policy", csp);
    return response;
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set("X-Request-ID", requestId);
  response.headers.set("Content-Security-Policy", csp);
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
