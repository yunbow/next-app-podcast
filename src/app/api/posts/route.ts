import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma/client";
import { logger } from "@/lib/logger";
import { getUserPlanId } from "@/lib/stripe/plan-guards";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      logger.warn({
        service: "api/posts",
      }, "Unauthorized post creation attempt");
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    // ソーシャル投稿は Premium 限定
    const plan = await getUserPlanId(session.user.id);
    if (plan !== "premium") {
      logger.warn({ service: "api/posts", userId: session.user.id, plan }, "Plan restriction: post creation requires Premium");
      return NextResponse.json(
        { error: "ソーシャル投稿は Premium プランでご利用いただけます" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { content, visibility = "public" } = body;

    if (!content || !content.trim()) {
      logger.warn({
        service: "api/posts",
        userId: session.user.id,
      }, "Invalid post content");
      return NextResponse.json({ error: "投稿内容が必要です" }, { status: 400 });
    }

    if (!["public", "followers", "private"].includes(visibility)) {
      logger.warn({
        service: "api/posts",
        userId: session.user.id,
        visibility,
      }, "Invalid visibility value");
      return NextResponse.json({ error: "無効な公開範囲です" }, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        content: content.trim(),
        visibility,
        authorId: session.user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    logger.info({
      service: "api/posts",
      userId: session.user.id,
      postId: post.id,
    }, "Post created successfully");

    return NextResponse.json(post);
  } catch (error) {
    logger.error({
      service: "api/posts",
      error: error instanceof Error ? error.message : "Unknown error",
    }, "Create post error");
    return NextResponse.json({ error: "投稿に失敗しました" }, { status: 500 });
  }
}
