"use client";

import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Bookmark } from "lucide-react";

interface Episode {
  id: string;
  title: string;
  description: string | null;
  audioUrl: string;
  duration: number | null;
  pubDate: Date;
  episodeNumber: number | null;
  seasonNumber: number | null;
}

interface EpisodeListProps {
  episodes: Episode[];
  podcastId: string;
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}時間${minutes}分`;
  }
  return `${minutes}分`;
}

export function EpisodeList({ episodes, podcastId }: EpisodeListProps) {
  if (episodes.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        エピソードがありません
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {episodes.map((episode) => (
        <Card key={episode.id}>
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Button
                size="icon"
                className="flex-shrink-0"
                onClick={() => {
                  // TODO: Implement play functionality
                }}
              >
                <Play className="h-4 w-4" />
              </Button>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{episode.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      {episode.seasonNumber && episode.episodeNumber && (
                        <span>S{episode.seasonNumber}E{episode.episodeNumber}</span>
                      )}
                      {episode.duration && (
                        <>
                          {episode.seasonNumber && episode.episodeNumber && <span>•</span>}
                          <span>{formatDuration(episode.duration)}</span>
                        </>
                      )}
                      <span>•</span>
                      <span>
                        {formatDistanceToNow(new Date(episode.pubDate), {
                          addSuffix: true,
                          locale: ja,
                        })}
                      </span>
                    </div>
                  </div>

                  <Button
                    size="icon"
                    variant="ghost"
                    className="flex-shrink-0"
                    onClick={() => {
                      // TODO: Implement bookmark functionality
                    }}
                  >
                    <Bookmark className="h-4 w-4" />
                  </Button>
                </div>

                {episode.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {episode.description}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
