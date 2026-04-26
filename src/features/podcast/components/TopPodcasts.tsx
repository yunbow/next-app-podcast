"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TopPodcastsProps {
  podcasts: Array<{
    podcast: {
      id: string;
      title: string;
      imageUrl: string | null;
    };
    totalMinutes: number;
    episodeCount: number;
  }>;
}

export function TopPodcasts({ podcasts }: TopPodcastsProps) {
  if (podcasts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>よく聴くポッドキャスト</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            データがありません
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>よく聴くポッドキャスト</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {podcasts.map((item, index) => (
            <Link
              key={item.podcast.id}
              href={`/podcasts/${item.podcast.id}`}
              className="flex items-center gap-3 p-2 rounded hover:bg-muted transition-colors"
            >
              <span className="text-lg font-bold text-muted-foreground w-6">
                {index + 1}
              </span>

              <div className="w-12 h-12 flex-shrink-0 rounded overflow-hidden bg-muted">
                {item.podcast.imageUrl ? (
                  <Image
                    src={item.podcast.imageUrl}
                    alt={item.podcast.title}
                    width={48}
                    height={48}
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    🎙️
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{item.podcast.title}</p>
                <p className="text-sm text-muted-foreground">
                  {item.totalMinutes}分 • {item.episodeCount}エピソード
                </p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
