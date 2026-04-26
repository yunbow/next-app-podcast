/**
 * 統一されたAPIエラーレスポンス
 */
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.details ? { details: this.details } : {}),
      },
    };
  }
}

/**
 * エラーコード定義
 */
export const ErrorCodes = {
  // 認証エラー (401)
  UNAUTHORIZED: "UNAUTHORIZED",
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  SESSION_EXPIRED: "SESSION_EXPIRED",

  // 認可エラー (403)
  FORBIDDEN: "FORBIDDEN",
  INSUFFICIENT_PERMISSIONS: "INSUFFICIENT_PERMISSIONS",

  // リクエストエラー (400)
  BAD_REQUEST: "BAD_REQUEST",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INVALID_INPUT: "INVALID_INPUT",

  // リソースエラー (404)
  NOT_FOUND: "NOT_FOUND",
  RESOURCE_NOT_FOUND: "RESOURCE_NOT_FOUND",

  // 競合エラー (409)
  CONFLICT: "CONFLICT",
  ALREADY_EXISTS: "ALREADY_EXISTS",

  // レート制限 (429)
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",

  // サーバーエラー (500)
  INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
  DATABASE_ERROR: "DATABASE_ERROR",
  EXTERNAL_API_ERROR: "EXTERNAL_API_ERROR",
} as const;

/**
 * 事前定義されたエラー
 */
export const ApiErrors = {
  unauthorized: (message = "認証が必要です") =>
    new ApiError(401, ErrorCodes.UNAUTHORIZED, message),

  forbidden: (message = "アクセスが拒否されました") =>
    new ApiError(403, ErrorCodes.FORBIDDEN, message),

  badRequest: (message = "不正なリクエストです", details?: unknown) =>
    new ApiError(400, ErrorCodes.BAD_REQUEST, message, details),

  validationError: (message = "入力値が不正です", details?: unknown) =>
    new ApiError(400, ErrorCodes.VALIDATION_ERROR, message, details),

  notFound: (message = "リソースが見つかりません") =>
    new ApiError(404, ErrorCodes.NOT_FOUND, message),

  conflict: (message = "リソースが既に存在します") =>
    new ApiError(409, ErrorCodes.CONFLICT, message),

  rateLimitExceeded: (message = "リクエスト制限を超えました") =>
    new ApiError(429, ErrorCodes.RATE_LIMIT_EXCEEDED, message),

  internalError: (message = "サーバーエラーが発生しました") =>
    new ApiError(500, ErrorCodes.INTERNAL_SERVER_ERROR, message),
};

/**
 * エラーハンドラー
 */
export function handleApiError(error: unknown): Response {
  // ApiErrorの場合
  if (error instanceof ApiError) {
    return Response.json(error.toJSON(), { status: error.statusCode });
  }

  // Zodエラーの場合
  if (error && typeof error === "object" && "issues" in error) {
    return Response.json(
      {
        error: {
          code: ErrorCodes.VALIDATION_ERROR,
          message: "入力値が不正です",
          details: error,
        },
      },
      { status: 400 }
    );
  }

  // Prismaエラーの場合
  if (error && typeof error === "object" && "code" in error) {
    const prismaError = error as { code: string; meta?: unknown };
    
    // Unique constraint violation
    if (prismaError.code === "P2002") {
      return Response.json(
        {
          error: {
            code: ErrorCodes.CONFLICT,
            message: "リソースが既に存在します",
            details: prismaError.meta,
          },
        },
        { status: 409 }
      );
    }

    // Record not found
    if (prismaError.code === "P2025") {
      return Response.json(
        {
          error: {
            code: ErrorCodes.NOT_FOUND,
            message: "リソースが見つかりません",
          },
        },
        { status: 404 }
      );
    }
  }

  // その他のエラー
  console.error("Unhandled error:", error);
  return Response.json(
    {
      error: {
        code: ErrorCodes.INTERNAL_SERVER_ERROR,
        message: "サーバーエラーが発生しました",
      },
    },
    { status: 500 }
  );
}
