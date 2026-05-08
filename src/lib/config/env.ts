import "server-only";
import { z } from "zod";

// See next-app-post/src/lib/config/env.ts for canonical template rationale.
const optionalString = (inner: z.ZodString) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.length === 0 ? undefined : v),
    inner.optional(),
  );
const optionalUrl = () =>
  z.preprocess(
    (v) => (typeof v === "string" && v.length === 0 ? undefined : v),
    z.url().optional(),
  );
const optionalEmail = () =>
  z.preprocess(
    (v) => (typeof v === "string" && v.length === 0 ? undefined : v),
    z.email().optional(),
  );

const EnvSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).optional(),

    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

    NEXTAUTH_SECRET: z
      .string()
      .min(32, "NEXTAUTH_SECRET must be at least 32 chars"),
    NEXTAUTH_URL: z.url("NEXTAUTH_URL must be a valid URL"),

    GOOGLE_CLIENT_ID: optionalString(z.string().min(1)),
    GOOGLE_CLIENT_SECRET: optionalString(z.string().min(1)),
    GITHUB_CLIENT_ID: optionalString(z.string().min(1)),
    GITHUB_CLIENT_SECRET: optionalString(z.string().min(1)),

    SMTP_HOST: optionalString(z.string().min(1)),
    SMTP_PORT: optionalString(z.string().min(1)),
    SMTP_USER: optionalString(z.string().min(1)),
    SMTP_PASSWORD: optionalString(z.string().min(1)),
    SMTP_FROM_EMAIL: optionalEmail(),
    SMTP_FROM_NAME: optionalString(z.string().min(1)),

    STRIPE_SECRET_KEY: optionalString(z.string().min(1)),
    STRIPE_PUBLISHABLE_KEY: optionalString(z.string().min(1)),
    STRIPE_WEBHOOK_SECRET: optionalString(z.string().min(1)),
    STRIPE_BASIC_PRICE_ID: optionalString(z.string().min(1)),
    STRIPE_PREMIUM_PRICE_ID: optionalString(z.string().min(1)),

    // Upstash Redis は middleware の Edge-safe rate limit で使用。middleware は
    // `import "server-only"` を通せないため env.ts ではなく process.env を直参照する。
    // ここで宣言するのは Node 側の consumer（将来の /api Route 等）と
    // superRefine による設定整合性チェックのため。
    UPSTASH_REDIS_REST_URL: optionalUrl(),
    UPSTASH_REDIS_REST_TOKEN: optionalString(z.string().min(1)),

    R2_ACCESS_KEY_ID: optionalString(z.string().min(1)),
    R2_SECRET_ACCESS_KEY: optionalString(z.string().min(1)),
    R2_BUCKET_NAME: optionalString(z.string().min(1)),
    R2_ENDPOINT: optionalUrl(),
    R2_PUBLIC_URL: optionalUrl(),

    NEXT_PUBLIC_APP_URL: optionalUrl(),
  })
  .superRefine((v, ctx) => {
    const pairs: Array<[string, Array<string | undefined>]> = [
      ["Google OAuth", [v.GOOGLE_CLIENT_ID, v.GOOGLE_CLIENT_SECRET]],
      ["GitHub OAuth", [v.GITHUB_CLIENT_ID, v.GITHUB_CLIENT_SECRET]],
      [
        "Stripe",
        [
          v.STRIPE_SECRET_KEY,
          v.STRIPE_PUBLISHABLE_KEY,
          v.STRIPE_WEBHOOK_SECRET,
        ],
      ],
      ["Upstash Redis", [v.UPSTASH_REDIS_REST_URL, v.UPSTASH_REDIS_REST_TOKEN]],
      ["R2 Storage", [v.R2_ACCESS_KEY_ID, v.R2_SECRET_ACCESS_KEY, v.R2_BUCKET_NAME, v.R2_ENDPOINT]],
    ];
    for (const [name, keys] of pairs) {
      const setCount = keys.filter(
        (k) => k !== undefined && k.length > 0,
      ).length;
      if (setCount !== 0 && setCount !== keys.length) {
        ctx.addIssue({
          code: "custom",
          message: `${name} keys must be all-set or all-unset`,
        });
      }
    }
    const smtpCore = [v.SMTP_HOST, v.SMTP_USER, v.SMTP_PASSWORD];
    const smtpSet = smtpCore.filter(
      (k) => k !== undefined && k.length > 0,
    ).length;
    if (smtpSet !== 0 && smtpSet !== smtpCore.length) {
      ctx.addIssue({
        code: "custom",
        message:
          "SMTP_HOST / SMTP_USER / SMTP_PASSWORD must be all-set or all-unset",
      });
    }
  });

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  const formatted = JSON.stringify(
    z.flattenError(parsed.error).fieldErrors,
    null,
    2,
  );
  throw new Error(`Invalid environment variables:\n${formatted}`);
}

export const env = parsed.data;
