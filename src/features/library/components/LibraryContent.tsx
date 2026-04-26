"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Playlist = { id: string; name: string; description: string | null; isPublic: boolean; createdAt: Date; _count: { items: number } };
type Bookmark = { id: string; position: number; note: string | null; createdAt: Date; episode: { id: string; title: string; duration: number | null; podcast: { id: string; title: string } } };
type History = { id: string; playedAt: Date; episode: { id: string; title: string; duration: number | null; podcast: { id: string; title: string } } };

function formatDuration(sec: number | null) {
  if (!sec) return "";
  const m = Math.floor(sec / 60);
  return m >= 60 ? `${Math.floor(m / 60)}時間${m % 60}分` : `${m}分`;
}

function formatPosition(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

type Tab = "playlists" | "bookmarks" | "history";

export function LibraryContent({ playlists, bookmarks, history }: { playlists: Playlist[]; bookmarks: Bookmark[]; history: History[] }) {
  const [tab, setTab] = useState<Tab>("playlists");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">ライブラリ</h1>

      <div className="flex gap-2">
        {([["playlists", "プレイリスト"], ["bookmarks", "ブックマーク"], ["history", "再生履歴"]] as [Tab, string][]).map(([key, label]) => (
          <Button key={key} variant={tab === key ? "default" : "outline"} size="sm" onClick={() => setTab(key)}>{label}</Button>
        ))}
      </div>

      {tab === "playlists" && (
        <div>
          {playlists.length === 0 ? (
            <Card><CardContent className="pt-6 text-center text-muted-foreground">プレイリストがまだありません</CardContent></Card>
          ) : (
            <div className="space-y-2">
              {playlists.map((p) => (
                <Card key={p.id}><CardContent className="pt-3 pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p._count.items}曲 · {p.isPublic ? "公開" : "非公開"}</p>
                    </div>
                  </div>
                </CardContent></Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "bookmarks" && (
        <div>
          {bookmarks.length === 0 ? (
            <Card><CardContent className="pt-6 text-center text-muted-foreground">ブックマークがありません</CardContent></Card>
          ) : (
            <div className="space-y-2">
              {bookmarks.map((b) => (
                <Card key={b.id}><CardContent className="pt-3 pb-3">
                  <p className="font-medium text-sm truncate">{b.episode.title}</p>
                  <p className="text-xs text-muted-foreground">{b.episode.podcast.title} · {formatPosition(b.position)}</p>
                  {b.note && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">📝 {b.note}</p>}
                </CardContent></Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "history" && (
        <div>
          {history.length === 0 ? (
            <Card><CardContent className="pt-6 text-center text-muted-foreground">再生履歴がありません</CardContent></Card>
          ) : (
            <div className="space-y-2">
              {history.map((h) => (
                <Card key={h.id}><CardContent className="pt-3 pb-3">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{h.episode.title}</p>
                      <p className="text-xs text-muted-foreground">{h.episode.podcast.title} · {formatDuration(h.episode.duration)}</p>
                    </div>
                    <span className="text-xs text-muted-foreground ml-2">{new Date(h.playedAt).toLocaleDateString("ja-JP")}</span>
                  </div>
                </CardContent></Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
