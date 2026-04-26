import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma/client";
import { logger } from "@/lib/logger";
import { getUserPlanId } from "@/lib/stripe/plan-guards";
import { PLAN_LIMITS } from "@/lib/stripe/plans";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    // プレイリスト作成は Basic 以上
    const plan = await getUserPlanId(session.user.id);
    const limit = PLAN_LIMITS.playlists[plan];

    if (limit === 0) {
      return NextResponse.json(
        { error: "プレイリストの作成は Basic 以上のプランでご利用いただけます", limitReached: true },
        { status: 403 },
      );
    }

    if (limit !== null) {
      const count = await prisma.playlist.count({
        where: { userId: session.user.id },
      });
      if (count >= limit) {
        return NextResponse.json(
          { error: `Basic プランでは最大${limit}件までプレイリストを作成できます。Premium にアップグレードしてください。`, limitReached: true },
          { status: 403 },
        );
      }
    }

    const body = await request.json();
    const { name, description, isPublic = false } = body;

    if (!name?.trim()) {
      return NextResponse.json({ error: "プレイリスト名が必要です" }, { status: 400 });
    }

    const playlist = await prisma.playlist.create({
      data: {
        userId: session.user.id,
        name: name.trim(),
        description: description?.trim() || null,
        isPublic,
      },
    });

    logger.info({ userId: session.user.id, playlistId: playlist.id }, "Playlist created");
    return NextResponse.json(playlist, { status: 201 });
  } catch (error) {
    logger.error({ error }, "Create playlist error");
    return NextResponse.json({ error: "プレイリストの作成に失敗しました" }, { status: 500 });
  }
}
