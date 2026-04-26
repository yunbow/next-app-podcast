"use client";

import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/common/EmptyState";
import { Music } from "lucide-react";

interface Playlist {
  id: string;
  name: string;
  description: string | null;
  isPublic: boolean;
  _count: {
    items: number;
  };
}

interface PlaylistGridProps {
  playlists: Playlist[];
}

export function PlaylistGrid({ playlists }: PlaylistGridProps) {
  if (playlists.length === 0) {
    return (
      <EmptyState
        title="プレイリストがありません"
        message="新しいプレイリストを作成して、お気に入りのエピソードをまとめましょう"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {playlists.map((playlist) => (
        <Link key={playlist.id} href={`/playlists/${playlist.id}`}>
          <Card className="h-full hover:shadow-lg transition-shadow">
            <CardHeader className="p-0">
              <div className="aspect-square relative overflow-hidden rounded-t-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Music className="h-16 w-16 text-white" />
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <h3 className="font-semibold line-clamp-2 mb-1">{playlist.name}</h3>
              {playlist.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {playlist.description}
                </p>
              )}
            </CardContent>
            <CardFooter className="p-4 pt-0 text-xs text-muted-foreground">
              <span>{playlist._count.items} エピソード</span>
              {playlist.isPublic && (
                <>
                  <span className="mx-2">•</span>
                  <span>公開</span>
                </>
              )}
            </CardFooter>
          </Card>
        </Link>
      ))}
    </div>
  );
}
