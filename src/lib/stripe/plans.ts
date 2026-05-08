import "server-only";
import { env } from "@/lib/config/env";

export type PlanId = "free" | "basic" | "premium";

export const PLAN_PRICE_IDS = {
  basic: env.STRIPE_BASIC_PRICE_ID,
  premium: env.STRIPE_PREMIUM_PRICE_ID,
} as const;

// null = unlimited
export const PLAN_LIMITS = {
  subscriptions: { free: 5, basic: null, premium: null },
  playlists:     { free: 0, basic: 3,    premium: null },
  downloads_monthly: { free: 0, basic: 10, premium: null },
} as const satisfies Record<string, Record<PlanId, number | null>>;

export function getPlanIdByPriceId(priceId: string | null | undefined): PlanId {
  if (!priceId) return "free";
  if (priceId === env.STRIPE_BASIC_PRICE_ID) return "basic";
  if (priceId === env.STRIPE_PREMIUM_PRICE_ID) return "premium";
  return "free";
}
