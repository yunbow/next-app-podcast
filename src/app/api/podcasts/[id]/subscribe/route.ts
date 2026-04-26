import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma/client";
import { logger } from "@/lib/logger";
import { getUserPlanId } from "@/lib/stripe/plan-guards";
import { PLAN_LIMITS } from "@/lib/stripe/plans";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      logger.warn({
        service: "api/podcasts/subscribe",
      }, "Unauthorized subscription attempt");
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id: podcastId } = await params;

    // Check if podcast exists
    const podcast = await prisma.podcast.findUnique({
      where: { id: podcastId },
    });

    if (!podcast) {
      logger.warn({
        service: "api/podcasts/subscribe",
        userId: session.user.id,
        podcastId,
      }, "Podcast not found for subscription");
      return NextResponse.json({ error: "ポッドキャストが見つかりません" }, { status: 404 });
    }

    // プラン別購読上限チェック
    const plan = await getUserPlanId(session.user.id);
    const limit = PLAN_LIMITS.subscriptions[plan];
    if (limit !== null) {
      const count = await prisma.podcastSubscription.count({
        where: { userId: session.user.id },
      });
      if (count >= limit) {
        return NextResponse.json(
          { error: `Free プランでは最大${limit}件まで購読できます。プランをアップグレードしてください。`, limitReached: true },
          { status: 403 },
        );
      }
    }

    // Check if already subscribed
    const existing = await prisma.podcastSubscription.findUnique({
      where: {
        userId_podcastId: {
          userId: session.user.id,
          podcastId,
        },
      },
    });

    if (existing) {
      logger.info({
        service: "api/podcasts/subscribe",
        userId: session.user.id,
        podcastId,
      }, "User already subscribed to podcast");
      return NextResponse.json({ error: "既に購読しています" }, { status: 400 });
    }

    // Create subscription
    await prisma.podcastSubscription.create({
      data: {
        userId: session.user.id,
        podcastId,
      },
    });

    logger.info({
      service: "api/podcasts/subscribe",
      userId: session.user.id,
      podcastId,
    }, "User subscribed to podcast");

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error({
      service: "api/podcasts/subscribe",
      error: error instanceof Error ? error.message : "Unknown error",
    }, "Subscribe error");
    return NextResponse.json({ error: "購読に失敗しました" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      logger.warn({
        service: "api/podcasts/unsubscribe",
      }, "Unauthorized unsubscription attempt");
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id: podcastId } = await params;

    // IDOR対策: 購読が存在することを確認してから削除
    const subscription = await prisma.podcastSubscription.findUnique({
      where: {
        userId_podcastId: {
          userId: session.user.id,
          podcastId,
        },
      },
    });

    if (!subscription) {
      logger.warn({
        service: "api/podcasts/unsubscribe",
        userId: session.user.id,
        podcastId,
      }, "Subscription not found for unsubscription");
      return NextResponse.json({ error: "購読が見つかりません" }, { status: 404 });
    }

    // Delete subscription
    await prisma.podcastSubscription.delete({
      where: {
        userId_podcastId: {
          userId: session.user.id,
          podcastId,
        },
      },
    });

    logger.info({
      service: "api/podcasts/unsubscribe",
      userId: session.user.id,
      podcastId,
    }, "User unsubscribed from podcast");

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error({
      service: "api/podcasts/unsubscribe",
      error: error instanceof Error ? error.message : "Unknown error",
    }, "Unsubscribe error");
    return NextResponse.json({ error: "購読解除に失敗しました" }, { status: 500 });
  }
}
