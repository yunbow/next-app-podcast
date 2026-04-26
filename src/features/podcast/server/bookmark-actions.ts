"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import type { ActionResult } from "@/lib/types/action-result";
import { CreateBookmarkSchema, type CreateBookmarkInput } from "../schema/podcast-schema";

export async function createBookmark(
  input: CreateBookmarkInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "認証が必要です" };
    }

    const validated = CreateBookmarkSchema.parse(input);

    const bookmark = await prisma.bookmark.create({
      data: {
        userId: session.user.id,
        episodeId: validated.episodeId,
        position: Math.floor(validated.position),
        note: validated.note,
      },
      select: { id: true },
    });

    logger.info(
      { bookmarkId: bookmark.id, episodeId: validated.episodeId },
      "Bookmark created",
    );
    revalidatePath("/library");
    return { success: true, data: { id: bookmark.id } };
  } catch (error) {
    logger.error({ error }, "Failed to create bookmark");
    return { success: false, error: "ブックマークの作成に失敗しました" };
  }
}
