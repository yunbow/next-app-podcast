"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Pagination } from "@/components/common/Pagination";
import { EmptyState } from "@/components/common/EmptyState";

interface Podcast {
  id: string;
  title: string;
  description: string | null;
  author: string | null;
  imageUrl: string | null;
  _count: {
    episodes: number;
    subscriptions: number;
  };
}

interface PodcastGridProps {
  podcasts: Podcast[];
  totalPages: number;
  currentPage: number;
}

export function PodcastGrid({ podcasts, totalPages, currentPage }: PodcastGridProps) {
  if (podcasts.length === 0) {
    return (
      <EmptyState
        title="ポッドキャストが見つかりません"
        message="検索条件を変更するか、新しいポッドキャストを購読してください"
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {podcasts.map((podcast) => (
          <Link key={podcast.id} href={`/podcasts/${podcast.id}`}>
            <Card className="h-full hover:shadow-lg transition-shadow">
              <CardHeader className="p-0">
                <div className="aspect-square relative overflow-hidden rounded-t-lg">
                  {podcast.imageUrl ? (
                    <Image
                      src={podcast.imageUrl}
                      alt={podcast.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <span className="text-4xl">🎙️</span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <h3 className="font-semibold line-clamp-2 mb-1">{podcast.title}</h3>
                {podcast.author && (
                  <p className="text-sm text-muted-foreground line-clamp-1">{podcast.author}</p>
                )}
              </CardContent>
              <CardFooter className="p-4 pt-0 text-xs text-muted-foreground">
                <span>{podcast._count.episodes} エピソード</span>
                <span className="mx-2">•</span>
                <span>{podcast._count.subscriptions} 購読者</span>
              </CardFooter>
            </Card>
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/dashboard" />
      )}
    </div>
  );
}
