"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import type { ActionResult } from "@/lib/types/action-result";
import { SubscribePodcastSchema, type SubscribePodcastInput } from "../schema/podcast-schema";
import { getUserPlanId } from "@/lib/stripe/plan-guards";
import { PLAN_LIMITS } from "@/lib/stripe/plans";

export async function subscribePodcast(input: SubscribePodcastInput): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "認証が必要です" };
    }

    const plan = await getUserPlanId(session.user.id);
    const limit = PLAN_LIMITS.subscriptions[plan];
    if (limit !== null) {
      const count = await prisma.podcastSubscription.count({
        where: { userId: session.user.id },
      });
      if (count >= limit) {
        return { success: false, error: `Free プランでは最大${limit}件まで購読できます。プランをアップグレードしてください。` };
      }
    }

    const validated = SubscribePodcastSchema.parse(input);
    const subscription = await prisma.podcastSubscription.create({
      data: {
        userId: session.user.id,
        podcastId: validated.podcastId,
      },
    });

    logger.info({ subscriptionId: subscription.id }, "Podcast subscribed");
    revalidatePath("/podcasts");
    return { success: true, data: { id: subscription.id } };
  } catch (error) {
    logger.error({ error }, "Failed to subscribe podcast");
    return { success: false, error: "購読に失敗しました" };
  }
}
