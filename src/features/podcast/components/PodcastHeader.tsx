"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { SubscribeButton } from "./SubscribeButton";

interface PodcastHeaderProps {
  podcast: {
    id: string;
    title: string;
    description: string | null;
    author: string | null;
    imageUrl: string | null;
    website: string | null;
    isSubscribed: boolean;
    genres: Array<{
      genre: {
        id: string;
        name: string;
      };
    }>;
    _count: {
      episodes: number;
      subscriptions: number;
    };
  };
}

export function PodcastHeader({ podcast }: PodcastHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row gap-6">
      <div className="w-full md:w-64 flex-shrink-0">
        <div className="aspect-square relative overflow-hidden rounded-lg">
          {podcast.imageUrl ? (
            <Image
              src={podcast.imageUrl}
              alt={podcast.title}
              fill
              sizes="(max-width: 768px) 100vw, 256px"
              priority
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="text-6xl">🎙️</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1">
        <h1 className="text-3xl font-bold mb-2">{podcast.title}</h1>
        {podcast.author && (
          <p className="text-lg text-muted-foreground mb-4">{podcast.author}</p>
        )}

        {podcast.genres.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {podcast.genres.map(({ genre }) => (
              <span
                key={genre.id}
                className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
              >
                {genre.name}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
          <span>{podcast._count.episodes} エピソード</span>
          <span>•</span>
          <span>{podcast._count.subscriptions} 購読者</span>
        </div>

        {podcast.description && (
          <p className="text-muted-foreground mb-6 whitespace-pre-wrap">
            {podcast.description}
          </p>
        )}

        <div className="flex gap-3">
          <SubscribeButton podcastId={podcast.id} isSubscribed={podcast.isSubscribed} />
          {podcast.website && (
            <Button variant="outline" asChild>
              <a href={podcast.website} target="_blank" rel="noopener noreferrer">
                ウェブサイト
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
