"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { env } from "@/lib/config/env";
import { logger } from "@/lib/logger";
import type { ActionResult } from "@/lib/types/action-result";
import { PLAN_PRICE_IDS } from "@/lib/stripe/plans";

const APP_URL = env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export async function createCheckoutSessionAction(
  planId: "basic" | "premium",
): Promise<ActionResult<{ url: string }>> {
  if (!stripe) return { success: false, error: "Stripe が設定されていません" };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "認証が必要です" };

  const priceId = PLAN_PRICE_IDS[planId];
  if (!priceId) return { success: false, error: "プランが設定されていません" };

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { stripeCustomerId: true, email: true },
    });
    if (!user) return { success: false, error: "ユーザーが見つかりません" };

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { userId: session.user.id },
      });
      customerId = customer.id;
      await prisma.user.update({
        where: { id: session.user.id },
        data: { stripeCustomerId: customerId },
      });
    }

    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${APP_URL}/settings/billing?success=true`,
      cancel_url: `${APP_URL}/settings/billing`,
      metadata: { userId: session.user.id },
    });

    if (!checkoutSession.url) {
      return { success: false, error: "チェックアウト URL の取得に失敗しました" };
    }

    return { success: true, data: { url: checkoutSession.url } };
  } catch (error) {
    logger.error({ error }, "Create checkout session error");
    return { success: false, error: "チェックアウトの作成に失敗しました" };
  }
}

export async function createPortalSessionAction(): Promise<
  ActionResult<{ url: string }>
> {
  if (!stripe) return { success: false, error: "Stripe が設定されていません" };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "認証が必要です" };

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { stripeCustomerId: true },
    });

    if (!user?.stripeCustomerId) {
      return { success: false, error: "サブスクリプションが見つかりません" };
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${APP_URL}/settings/billing`,
    });

    return { success: true, data: { url: portalSession.url } };
  } catch (error) {
    logger.error({ error }, "Create portal session error");
    return { success: false, error: "ポータルの作成に失敗しました" };
  }
}
