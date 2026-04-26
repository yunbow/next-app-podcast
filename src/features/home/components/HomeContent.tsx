"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { usePlayerStore } from "@/lib/stores/player-store";

type PlayHistory = {
  id: string; position: number; completed: boolean; playedAt: Date;
  episode: {
    id: string; title: string; duration: number | null; audioUrl: string;
    podcast: { id: string; title: string; imageUrl: string | null };
  };
};
type Episode = {
  id: string; title: string; description: string | null; duration: number | null; pubDate: Date | null; audioUrl: string;
  podcast: { id: string; title: string; imageUrl: string | null };
};

function formatDuration(sec: number | null) {
  if (!sec) return "";
  const m = Math.floor(sec / 60);
  return m >= 60 ? `${Math.floor(m / 60)}時間${m % 60}分` : `${m}分`;
}

export function HomeContent({ userName, subscriptionCount, playlistCount, recentHistory, recentEpisodes }: {
  userName: string; subscriptionCount: number; playlistCount: number; recentHistory: PlayHistory[]; recentEpisodes: Episode[];
}) {
  const setEpisode = usePlayerStore((s) => s.setEpisode);

  const playFromHistory = (h: PlayHistory) => {
    setEpisode({
      id: h.episode.id,
      title: h.episode.title,
      audioUrl: h.episode.audioUrl,
      podcastTitle: h.episode.podcast.title,
      podcastId: h.episode.podcast.id,
      duration: h.episode.duration ?? undefined,
    });
  };

  const playEpisode = (ep: Episode) => {
    setEpisode({
      id: ep.id,
      title: ep.title,
      audioUrl: ep.audioUrl,
      podcastTitle: ep.podcast.title,
      podcastId: ep.podcast.id,
      duration: ep.duration ?? undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">おかえりなさい、{userName || "ゲスト"}さん</h1>
        <p className="text-muted-foreground">お気に入りのポッドキャストを楽しみましょう</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">購読中</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{subscriptionCount}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">プレイリスト</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{playlistCount}</p></CardContent></Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/search"><Button>ポッドキャストを探す</Button></Link>
        <Link href="/subscriptions"><Button variant="outline">購読中</Button></Link>
        <Link href="/library"><Button variant="outline">ライブラリ</Button></Link>
      </div>

      {recentHistory.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">最近再生したエピソード</h2>
          <div className="space-y-2">
            {recentHistory.map((h) => (
              <Card key={h.id}>
                <CardContent className="pt-3 pb-3">
                  <div className="flex items-center gap-3">
                    <Button
                      size="icon"
                      variant="outline"
                      className="flex-shrink-0 h-9 w-9"
                      onClick={() => playFromHistory(h)}
                      aria-label="続きから再生"
                    >
                      <Play className="h-4 w-4" />
                    </Button>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{h.episode.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {h.episode.podcast.title} · {formatDuration(h.episode.duration)}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground ml-2 flex-shrink-0">
                      {h.completed ? "完了" : "再生中"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {recentEpisodes.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">新着エピソード</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recentEpisodes.map((ep) => (
              <Card key={ep.id}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-start gap-3">
                    <Button
                      size="icon"
                      variant="outline"
                      className="flex-shrink-0 h-9 w-9 mt-0.5"
                      onClick={() => playEpisode(ep)}
                      aria-label="再生"
                    >
                      <Play className="h-4 w-4" />
                    </Button>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm truncate">{ep.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{ep.podcast.title}</p>
                      {ep.description && <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{ep.description}</p>}
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        {ep.duration && <span>{formatDuration(ep.duration)}</span>}
                        {ep.pubDate && <span>{new Date(ep.pubDate).toLocaleDateString("ja-JP")}</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
