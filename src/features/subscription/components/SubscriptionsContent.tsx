"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Subscription = {
  id: string; createdAt: Date;
  podcast: {
    id: string; title: string; description: string | null; author: string | null; imageUrl: string | null;
    _count: { episodes: number };
    episodes: { pubDate: Date | null }[];
  };
};

export function SubscriptionsContent({ subscriptions }: { subscriptions: Subscription[] }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">購読中</h1>
        <p className="text-sm text-muted-foreground">{subscriptions.length}件</p>
      </div>

      {subscriptions.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            <p>購読中のポッドキャストがありません</p>
            <Link href="/podcasts" className="text-primary hover:underline text-sm mt-2 inline-block">ポッドキャストを探す</Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {subscriptions.map((s) => (
            <Card key={s.id}>
              <CardContent className="pt-4 pb-4">
                <div className="flex gap-3">
                  {s.podcast.imageUrl && <img src={s.podcast.imageUrl} alt="" className="w-16 h-16 rounded object-cover flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{s.podcast.title}</p>
                    {s.podcast.author && <p className="text-xs text-muted-foreground">{s.podcast.author}</p>}
                    {s.podcast.description && <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{s.podcast.description}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span>{s.podcast._count.episodes}エピソード</span>
                      {s.podcast.episodes[0]?.pubDate && (
                        <span>最新: {new Date(s.podcast.episodes[0].pubDate).toLocaleDateString("ja-JP")}</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
