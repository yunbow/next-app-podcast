import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma/client";
import { parsePodcastFeed } from "@/lib/rss/parser";
import { logger } from "@/lib/logger";
import { getUserPlanId } from "@/lib/stripe/plan-guards";
import { PLAN_LIMITS } from "@/lib/stripe/plans";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      logger.warn({
        service: "api/podcasts",
      }, "Unauthorized podcast addition attempt");
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const body = await request.json();
    const { rssUrl } = body;

    if (!rssUrl) {
      logger.warn({
        service: "api/podcasts",
        userId: session.user.id,
      }, "Missing RSS URL in podcast request");
      return NextResponse.json({ error: "RSS URLが必要です" }, { status: 400 });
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

    let parsed: URL;
    try {
      parsed = new URL(rssUrl);
    } catch {
      return NextResponse.json({ error: "有効なURLではありません" }, { status: 400 });
    }
    if (parsed.protocol !== "https:") {
      logger.warn({
        service: "api/podcasts",
        userId: session.user.id,
        protocol: parsed.protocol,
      }, "Non-HTTPS RSS URL rejected");
      return NextResponse.json(
        { error: "HTTPS の RSS フィードのみ追加できます" },
        { status: 400 }
      );
    }

    // Check if podcast already exists
    const existing = await prisma.podcast.findUnique({
      where: { rssUrl },
    });

    if (existing) {
      // Subscribe user to existing podcast
      await prisma.podcastSubscription.upsert({
        where: {
          userId_podcastId: {
            userId: session.user.id,
            podcastId: existing.id,
          },
        },
        create: {
          userId: session.user.id,
          podcastId: existing.id,
        },
        update: {},
      });

      logger.info({
        service: "api/podcasts",
        userId: session.user.id,
        podcastId: existing.id,
      }, "User subscribed to existing podcast");

      return NextResponse.json({ id: existing.id, existing: true });
    }

    // Parse RSS feed
    const feedData = await parsePodcastFeed(rssUrl);

    // Create podcast
    const podcast = await prisma.podcast.create({
      data: {
        title: feedData.title,
        description: feedData.description,
        author: feedData.author,
        imageUrl: feedData.imageUrl,
        rssUrl,
        website: feedData.website,
        language: feedData.language,
        lastFetched: new Date(),
      },
    });

    // Create episodes
    if (feedData.episodes.length > 0) {
      await prisma.episode.createMany({
        data: feedData.episodes.map((ep) => ({
          podcastId: podcast.id,
          title: ep.title,
          description: ep.description,
          audioUrl: ep.audioUrl,
          duration: ep.duration,
          pubDate: ep.pubDate,
          imageUrl: ep.imageUrl,
          episodeNumber: ep.episodeNumber,
          seasonNumber: ep.seasonNumber,
        })),
      });
    }

    // Subscribe user to new podcast
    await prisma.podcastSubscription.create({
      data: {
        userId: session.user.id,
        podcastId: podcast.id,
      },
    });

    logger.info({
      service: "api/podcasts",
      userId: session.user.id,
      podcastId: podcast.id,
      episodeCount: feedData.episodes.length,
    }, "New podcast added and user subscribed");

    return NextResponse.json({ id: podcast.id, existing: false });
  } catch (error) {
    logger.error({
      service: "api/podcasts",
      error: error instanceof Error ? error.message : "Unknown error",
    }, "Add podcast error");
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "ポッドキャストの追加に失敗しました" },
      { status: 500 }
    );
  }
}
