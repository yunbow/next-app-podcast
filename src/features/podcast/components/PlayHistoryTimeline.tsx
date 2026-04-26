"use client";

import { useEffect, useState } from "react";
import { getEpisodePlayHistory } from "../server/play-history-actions";

interface TimelineEvent {
  id: string;
  type: string;
  position: number;
  fromPosition: number | null;
  playedAt: Date | string;
}

interface PlayHistoryTimelineProps {
  episodeId: string;
  durationSec: number;
  /** クリック時のシーク。未指定なら読取専用 */
  onSeek?: (positionSec: number) => void;
  /** 再描画トリガ（例: 再生完了後）*/
  refreshKey?: number;
}

function formatSec(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0)
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * 再生履歴をエピソードの長さに対する位置として点で可視化する。
 *  - progress: 小さな灰ドット（定期保存の到達点）
 *  - jump: 矢印風の線分（from → to）を赤橙で表示
 *  - complete: 右端のチェック
 */
export function PlayHistoryTimeline({
  episodeId,
  durationSec,
  onSeek,
  refreshKey,
}: PlayHistoryTimelineProps) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      const result = await getEpisodePlayHistory(episodeId);
      if (cancelled) return;
      setEvents(result.success ? result.data : []);
      setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [episodeId, refreshKey]);

  if (isLoading) {
    return <p className="text-xs text-muted-foreground">読み込み中...</p>;
  }

  if (durationSec <= 0 || events.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">まだ再生履歴がありません</p>
    );
  }

  const pct = (sec: number) =>
    Math.max(0, Math.min(100, (sec / durationSec) * 100));

  const progress = events.filter((e) => e.type === "progress");
  const jumps = events.filter((e) => e.type === "jump");
  const completes = events.filter((e) => e.type === "complete");

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>再生履歴タイムライン</span>
        <span>
          {events.length} イベント
          {jumps.length > 0 && `（うちジャンプ ${jumps.length}）`}
        </span>
      </div>

      <div className="relative h-10 w-full rounded border bg-muted/30">
        {/* Progress dots */}
        {progress.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => onSeek?.(e.position)}
            disabled={!onSeek}
            aria-label={`${formatSec(e.position)} に移動`}
            title={`${formatSec(e.position)} — 定期保存`}
            className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted-foreground/50 transition hover:scale-150 disabled:cursor-default"
            style={{ left: `${pct(e.position)}%` }}
          />
        ))}

        {/* Jump arrows (from → to) */}
        {jumps.map((e) => {
          if (e.fromPosition == null) return null;
          const fromP = pct(e.fromPosition);
          const toP = pct(e.position);
          const left = Math.min(fromP, toP);
          const width = Math.abs(toP - fromP);
          return (
            <div key={e.id} className="absolute inset-y-0" style={{ left: `${left}%`, width: `${width}%` }}>
              <div
                className="absolute top-1/2 h-[2px] w-full -translate-y-1/2 bg-orange-500/60"
                title={`ジャンプ: ${formatSec(e.fromPosition)} → ${formatSec(e.position)}`}
              />
              <button
                type="button"
                onClick={() => onSeek?.(e.position)}
                disabled={!onSeek}
                aria-label={`${formatSec(e.position)} に移動`}
                title={`ジャンプ先 ${formatSec(e.position)}`}
                className="absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-orange-500 transition hover:scale-150 disabled:cursor-default"
                style={{ left: toP >= fromP ? "calc(100% - 5px)" : "0" }}
              />
            </div>
          );
        })}

        {/* Complete markers */}
        {completes.map((e) => (
          <div
            key={e.id}
            className="absolute top-1/2 -translate-y-1/2 text-green-600"
            style={{ left: `${pct(e.position)}%` }}
            title={`完了 ${formatSec(e.position)}`}
          >
            ✓
          </div>
        ))}

        {/* 0s label */}
        <span className="absolute left-1 top-0 text-[10px] text-muted-foreground">
          0:00
        </span>
        <span className="absolute right-1 top-0 text-[10px] text-muted-foreground">
          {formatSec(durationSec)}
        </span>
      </div>

      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-muted-foreground/50" />
          定期保存
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          ジャンプ
        </span>
        <span className="flex items-center gap-1">
          <span className="text-green-600">✓</span>
          完了
        </span>
      </div>
    </div>
  );
}
