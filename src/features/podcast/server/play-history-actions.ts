"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import type { ActionResult } from "@/lib/types/action-result";

export type PlayHistoryType = "progress" | "jump" | "resume" | "complete";

async function getSessionUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

async function verifyEpisode(episodeId: string): Promise<boolean> {
  const found = await prisma.episode.findUnique({
    where: { id: episodeId },
    select: { id: true },
  });
  return !!found;
}

export interface RecordProgressInput {
  episodeId: string;
  position: number; // seconds
  playbackRate?: number;
  volume?: number;
  completed?: boolean;
}

/**
 * 定期保存（timeupdate でスロットリング呼出想定）。type='progress' で記録。
 * 同一エピソードの連続 progress イベントは位置のみで識別するため、
 * 呼び出し側でスロットリングすること（例: 10 秒ごと）。
 */
export async function recordPlayProgress(
  input: RecordProgressInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const userId = await getSessionUserId();
    if (!userId) return { success: false, error: "認証が必要です" };

    if (!Number.isFinite(input.position) || input.position < 0) {
      return { success: false, error: "position が不正です" };
    }

    if (!(await verifyEpisode(input.episodeId))) {
      return { success: false, error: "エピソードが見つかりません" };
    }

    const row = await prisma.playHistory.create({
      data: {
        userId,
        episodeId: input.episodeId,
        position: Math.floor(input.position),
        playbackRate: input.playbackRate ?? 1,
        volume: input.volume ?? 1,
        completed: input.completed ?? false,
        type: input.completed ? "complete" : "progress",
      },
      select: { id: true },
    });

    return { success: true, data: { id: row.id } };
  } catch (error) {
    logger.error({ error, input }, "Failed to record play progress");
    return { success: false, error: "再生位置の記録に失敗しました" };
  }
}

export interface RecordJumpInput {
  episodeId: string;
  fromPosition: number;
  toPosition: number;
  playbackRate?: number;
}

/**
 * 章ジャンプ / 大幅シーク時の記録。遷移前後の position を残すので
 * タイムライン表示や「どこから飛んだか」が後から辿れる。
 */
export async function recordChapterJump(
  input: RecordJumpInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const userId = await getSessionUserId();
    if (!userId) return { success: false, error: "認証が必要です" };

    if (!(await verifyEpisode(input.episodeId))) {
      return { success: false, error: "エピソードが見つかりません" };
    }

    const row = await prisma.playHistory.create({
      data: {
        userId,
        episodeId: input.episodeId,
        position: Math.floor(input.toPosition),
        fromPosition: Math.floor(input.fromPosition),
        playbackRate: input.playbackRate ?? 1,
        type: "jump",
      },
      select: { id: true },
    });

    return { success: true, data: { id: row.id } };
  } catch (error) {
    logger.error({ error, input }, "Failed to record chapter jump");
    return { success: false, error: "章ジャンプの記録に失敗しました" };
  }
}

/**
 * 続きから再生用: 当該ユーザー×エピソードの最新位置を返す。
 * type を問わず最新の1件を取得（progress/jump 両方含む）。
 */
export async function getLatestPosition(
  episodeId: string
): Promise<ActionResult<{ position: number; completed: boolean } | null>> {
  try {
    const userId = await getSessionUserId();
    if (!userId) return { success: true, data: null };

    const row = await prisma.playHistory.findFirst({
      where: { userId, episodeId },
      orderBy: { playedAt: "desc" },
      select: { position: true, completed: true },
    });

    return { success: true, data: row };
  } catch (error) {
    logger.error({ error, episodeId }, "Failed to get latest position");
    return { success: false, error: "最新位置の取得に失敗しました" };
  }
}

/**
 * エピソードのタイムライン表示用: 当該ユーザー×エピソードの履歴を時系列で返す。
 */
export async function getEpisodePlayHistory(
  episodeId: string
): Promise<
  ActionResult<
    Array<{
      id: string;
      type: string;
      position: number;
      fromPosition: number | null;
      playedAt: Date;
    }>
  >
> {
  try {
    const userId = await getSessionUserId();
    if (!userId) return { success: true, data: [] };

    const rows = await prisma.playHistory.findMany({
      where: { userId, episodeId },
      orderBy: { playedAt: "asc" },
      select: {
        id: true,
        type: true,
        position: true,
        fromPosition: true,
        playedAt: true,
      },
    });

    return { success: true, data: rows };
  } catch (error) {
    logger.error({ error, episodeId }, "Failed to get episode play history");
    return { success: false, error: "再生履歴の取得に失敗しました" };
  }
}
