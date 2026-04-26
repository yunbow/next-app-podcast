"use client";

import Link from "next/link";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslations } from "@/lib/i18n";

type Subscription = {
  id: string;
  podcast: {
    id: string;
    title: string;
    author: string | null;
    imageUrl: string | null;
    _count: { episodes: number };
  };
};

type Props = {
  user: { id: string; username: string | null; name: string | null; image: string | null; email: string; createdAt: Date };
  isOwnProfile: boolean;
  followerCount: number;
  followingCount: number;
  subscriptions: Subscription[];
};

function getImageUrl(src: string | null): string | undefined {
  if (!src) return undefined;
  if (src.startsWith("data:") || src.startsWith("http")) return src;
  if (src.startsWith("/uploads/")) return `/api/images${src.replace("/uploads/", "/")}`;
  return src;
}

export function ProfileContent({
  user,
  isOwnProfile,
  followerCount,
  followingCount,
  subscriptions,
}: Props) {
  const t = useTranslations();

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-4 mb-4">
            <Avatar className="h-20 w-20 border-4 border-background">
              <AvatarImage src={getImageUrl(user.image)} />
              <AvatarFallback className="text-2xl">{user.name?.[0]?.toUpperCase() || "U"}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold truncate">{user.name || t.common.nameNotSet}</h1>
              {user.username && <p className="text-sm text-muted-foreground">@{user.username}</p>}
              <p className="text-sm text-muted-foreground mt-1">{t.profile.registeredAt}{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
            {isOwnProfile && (
              <Link href={`/users/${user.id}/edit`}><Button variant="outline">{t.profile.editProfile}</Button></Link>
            )}
          </div>

          {/* Follow / Follower */}
          <div className="flex gap-6 pt-4 border-t">
            <Link
              href={`/users/${user.id}/following`}
              className="hover:underline"
              aria-label={`フォロー ${followingCount}人`}
            >
              <span className="font-bold">{followingCount}</span>
              <span className="text-sm text-muted-foreground ml-1">フォロー</span>
            </Link>
            <Link
              href={`/users/${user.id}/followers`}
              className="hover:underline"
              aria-label={`フォロワー ${followerCount}人`}
            >
              <span className="font-bold">{followerCount}</span>
              <span className="text-sm text-muted-foreground ml-1">フォロワー</span>
            </Link>
          </div>

          <div className="space-y-3 pt-4 border-t mt-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground w-32">{t.profile.email}</span>
              <span className="text-sm">{user.email}</span>
            </div>
            {user.username && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-32">{t.profile.userId}</span>
                <span className="text-sm">{user.username}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Subscriptions */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-base">購読中</CardTitle>
          {isOwnProfile && (
            <Link href="/subscriptions" className="text-xs text-primary hover:underline">
              すべて見る
            </Link>
          )}
        </CardHeader>
        <CardContent>
          {subscriptions.length === 0 ? (
            <p className="text-sm text-muted-foreground">購読中のポッドキャストがありません</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {subscriptions.map((s) => (
                <Link
                  key={s.id}
                  href={`/podcasts/${s.podcast.id}`}
                  className="block group"
                >
                  <div className="aspect-square relative overflow-hidden rounded-md bg-muted">
                    {s.podcast.imageUrl ? (
                      <Image
                        src={s.podcast.imageUrl}
                        alt={s.podcast.title}
                        fill
                        sizes="(max-width: 640px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🎙️</div>
                    )}
                  </div>
                  <p className="text-xs font-semibold line-clamp-2 leading-tight mt-1.5">
                    {s.podcast.title}
                  </p>
                  {s.podcast.author && (
                    <p className="text-[10px] text-muted-foreground line-clamp-1">
                      {s.podcast.author}
                    </p>
                  )}
                  <p className="text-[10px] text-muted-foreground">
                    {s.podcast._count.episodes}本
                  </p>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
