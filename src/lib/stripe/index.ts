import Stripe from "stripe";
import { env } from "@/lib/config/env";

// STRIPE_MOCK_HOST が設定されている場合は stripe-mock (localhost:12111) へルーティングする。
// env.ts のスキーマ管理外のため process.env を直参照 (dev-only 設定のため)。
const mockHostOptions: Partial<Stripe.StripeConfig> = process.env.STRIPE_MOCK_HOST
  ? {
      host: process.env.STRIPE_MOCK_HOST,
      port: 12111,
      protocol: "http",
    }
  : {};

export const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-02-24.acacia",
      ...mockHostOptions,
    })
  : null;
