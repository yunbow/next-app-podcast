"use client";

import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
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
  subscribedIds?: string[];
}

export function PodcastGrid({ podcasts, totalPages, currentPage, subscribedIds = [] }: PodcastGridProps) {
  const subscribedSet = new Set(subscribedIds);
  if (podcasts.length === 0) {
    return (
      <EmptyState
        title="ポッドキャストが見つかりません"
        message="検索条件を変更するか、新しいポッドキャストを購読してください"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {podcasts.map((podcast) => {
          const isSubscribed = subscribedSet.has(podcast.id);
          return (
            <Link key={podcast.id} href={`/podcasts/${podcast.id}`}>
              <Card className="h-full overflow-hidden p-0 gap-0 hover:shadow-md transition-shadow">
                <div className="aspect-square relative overflow-hidden bg-muted">
                  {podcast.imageUrl ? (
                    <Image
                      src={podcast.imageUrl}
                      alt={podcast.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-2xl">🎙️</span>
                    </div>
                  )}
                  {isSubscribed && (
                    <span
                      className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 rounded-full bg-primary text-primary-foreground px-1.5 py-0.5 text-[10px] font-semibold shadow"
                      aria-label="購読中"
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      購読中
                    </span>
                  )}
                </div>
                <div className="p-2.5">
                  <h3 className="text-sm font-semibold line-clamp-2 leading-tight">
                    {podcast.title}
                  </h3>
                  {podcast.author && (
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                      {podcast.author}
                    </p>
                  )}
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {podcast._count.episodes}本 · {podcast._count.subscriptions}購読
                  </p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/search" />
      )}
    </div>
  );
}
