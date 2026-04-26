"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { ClientPagination } from "@/components/common/ClientPagination";
import { usePlayerStore } from "@/lib/stores/player-store";

type Bookmark = {
  id: string;
  position: number;
  note: string | null;
  createdAt: Date;
  episode: {
    id: string;
    title: string;
    duration: number | null;
    audioUrl: string;
    podcast: { id: string; title: string };
  };
};

type History = {
  id: string;
  playedAt: Date;
  position: number;
  episode: {
    id: string;
    title: string;
    duration: number | null;
    audioUrl: string;
    podcast: { id: string; title: string };
  };
};

const PAGE_SIZE = 10;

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

type Tab = "bookmarks" | "history";

export function LibraryContent({ bookmarks, history }: { bookmarks: Bookmark[]; history: History[] }) {
  const [tab, setTab] = useState<Tab>("history");
  const [bookmarkPage, setBookmarkPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const setEpisode = usePlayerStore((s) => s.setEpisode);

  const bookmarksTotal = Math.ceil(bookmarks.length / PAGE_SIZE);
  const historyTotal = Math.ceil(history.length / PAGE_SIZE);

  const pagedBookmarks = bookmarks.slice((bookmarkPage - 1) * PAGE_SIZE, bookmarkPage * PAGE_SIZE);
  const pagedHistory = history.slice((historyPage - 1) * PAGE_SIZE, historyPage * PAGE_SIZE);

  const playFromBookmark = (b: Bookmark) => {
    setEpisode({
      id: b.episode.id,
      title: b.episode.title,
      audioUrl: b.episode.audioUrl,
      podcastTitle: b.episode.podcast.title,
      podcastId: b.episode.podcast.id,
      duration: b.episode.duration ?? undefined,
      startPosition: b.position,
    });
  };

  const playHistoryItem = (h: History) => {
    setEpisode({
      id: h.episode.id,
      title: h.episode.title,
      audioUrl: h.episode.audioUrl,
      podcastTitle: h.episode.podcast.title,
      podcastId: h.episode.podcast.id,
      duration: h.episode.duration ?? undefined,
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">ライブラリ</h1>

      <div className="flex gap-2">
        {([["history", "再生したもの"], ["bookmarks", "ブックマーク"]] as [Tab, string][]).map(([key, label]) => (
          <Button key={key} variant={tab === key ? "default" : "outline"} size="sm" onClick={() => setTab(key)}>{label}</Button>
        ))}
      </div>

      {tab === "history" && (
        <div>
          {history.length === 0 ? (
            <Card><CardContent className="pt-6 text-center text-muted-foreground">再生したエピソードがありません</CardContent></Card>
          ) : (
            <>
              <div className="space-y-2">
                {pagedHistory.map((h) => (
                  <Card key={h.id}>
                    <CardContent className="pt-3 pb-3">
                      <div className="flex items-center gap-3">
                        <Button
                          size="icon"
                          variant="outline"
                          className="flex-shrink-0 h-9 w-9"
                          onClick={() => playHistoryItem(h)}
                          aria-label="続きから再生"
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm truncate">{h.episode.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {h.episode.podcast.title} · {formatDuration(h.episode.duration)}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground ml-2 flex-shrink-0">
                          {new Date(h.playedAt).toLocaleDateString("ja-JP")}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <ClientPagination currentPage={historyPage} totalPages={historyTotal} onPageChange={setHistoryPage} />
            </>
          )}
        </div>
      )}

      {tab === "bookmarks" && (
        <div>
          {bookmarks.length === 0 ? (
            <Card><CardContent className="pt-6 text-center text-muted-foreground">ブックマークがありません</CardContent></Card>
          ) : (
            <>
              <div className="space-y-2">
                {pagedBookmarks.map((b) => (
                  <Card key={b.id}>
                    <CardContent className="pt-3 pb-3">
                      <div className="flex items-center gap-3">
                        <Button
                          size="icon"
                          variant="outline"
                          className="flex-shrink-0 h-9 w-9"
                          onClick={() => playFromBookmark(b)}
                          aria-label={`${formatPosition(b.position)} から再生`}
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm truncate">{b.episode.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {b.episode.podcast.title} · {formatPosition(b.position)}
                          </p>
                          {b.note && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">📝 {b.note}</p>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <ClientPagination currentPage={bookmarkPage} totalPages={bookmarksTotal} onPageChange={setBookmarkPage} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
