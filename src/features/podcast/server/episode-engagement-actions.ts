"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import type { ActionResult } from "@/lib/types/action-result";
import {
  CreateEpisodeCommentSchema,
  ToggleEpisodeReactionSchema,
  type CreateEpisodeCommentInput,
  type ToggleEpisodeReactionInput,
} from "../schema/episode-engagement-schema";

export type EpisodeCommentItem = {
  id: string;
  content: string;
  createdAt: Date;
  user: { id: string; name: string | null; image: string | null };
};

export async function createEpisodeComment(
  input: CreateEpisodeCommentInput,
): Promise<ActionResult<EpisodeCommentItem>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "認証が必要です" };
    }

    const validated = CreateEpisodeCommentSchema.parse(input);
    const comment = await prisma.episodeComment.create({
      data: {
        userId: session.user.id,
        episodeId: validated.episodeId,
        content: validated.content,
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        user: { select: { id: true, name: true, image: true } },
      },
    });

    logger.info({ commentId: comment.id, episodeId: validated.episodeId }, "Episode comment created");
    return { success: true, data: comment };
  } catch (error) {
    logger.error({ error }, "Failed to create episode comment");
    if (error instanceof Error && error.message.includes("コメント")) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "コメントの投稿に失敗しました" };
  }
}

export async function deleteEpisodeComment(
  commentId: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "認証が必要です" };
    }

    const existing = await prisma.episodeComment.findUnique({
      where: { id: commentId },
      select: { userId: true },
    });
    if (!existing) {
      return { success: false, error: "コメントが見つかりません" };
    }
    if (existing.userId !== session.user.id) {
      return { success: false, error: "自分のコメントのみ削除できます" };
    }

    await prisma.episodeComment.delete({ where: { id: commentId } });
    return { success: true, data: { id: commentId } };
  } catch (error) {
    logger.error({ error }, "Failed to delete episode comment");
    return { success: false, error: "コメントの削除に失敗しました" };
  }
}

export async function listEpisodeComments(
  episodeId: string,
): Promise<ActionResult<EpisodeCommentItem[]>> {
  try {
    const comments = await prisma.episodeComment.findMany({
      where: { episodeId },
      select: {
        id: true,
        content: true,
        createdAt: true,
        user: { select: { id: true, name: true, image: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return { success: true, data: comments };
  } catch (error) {
    logger.error({ error }, "Failed to list episode comments");
    return { success: false, error: "コメントの取得に失敗しました" };
  }
}

/** Toggle a reaction: creates if absent, deletes if present. Returns the new state. */
export async function toggleEpisodeReaction(
  input: ToggleEpisodeReactionInput,
): Promise<ActionResult<{ active: boolean; count: number }>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "認証が必要です" };
    }

    const validated = ToggleEpisodeReactionSchema.parse(input);
    const userId = session.user.id;

    const existing = await prisma.episodeReaction.findUnique({
      where: {
        userId_episodeId_type: {
          userId,
          episodeId: validated.episodeId,
          type: validated.type,
        },
      },
    });

    let active: boolean;
    if (existing) {
      await prisma.episodeReaction.delete({ where: { id: existing.id } });
      active = false;
    } else {
      await prisma.episodeReaction.create({
        data: {
          userId,
          episodeId: validated.episodeId,
          type: validated.type,
        },
      });
      active = true;
    }

    const count = await prisma.episodeReaction.count({
      where: { episodeId: validated.episodeId, type: validated.type },
    });

    revalidatePath(`/podcasts/[id]`, "page");
    return { success: true, data: { active, count } };
  } catch (error) {
    logger.error({ error }, "Failed to toggle episode reaction");
    return { success: false, error: "リアクションの更新に失敗しました" };
  }
}
