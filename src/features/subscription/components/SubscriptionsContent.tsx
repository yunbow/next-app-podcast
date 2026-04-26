"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ClientPagination } from "@/components/common/ClientPagination";

type Subscription = {
  id: string; createdAt: Date;
  podcast: {
    id: string; title: string; description: string | null; author: string | null; imageUrl: string | null;
    _count: { episodes: number };
    episodes: { pubDate: Date | null }[];
  };
};

const PAGE_SIZE = 10;

export function SubscriptionsContent({ subscriptions }: { subscriptions: Subscription[] }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(subscriptions.length / PAGE_SIZE);
  const paged = subscriptions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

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
            <Link href="/search" className="text-primary hover:underline text-sm mt-2 inline-block">ポッドキャストを探す</Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-3">
            {paged.map((s) => (
              <Link key={s.id} href={`/podcasts/${s.podcast.id}`} className="block">
                <Card className="hover:bg-accent transition-colors">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex gap-3">
                      {s.podcast.imageUrl && <Image src={s.podcast.imageUrl} alt="" width={64} height={64} className="rounded object-cover flex-shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold truncate">{s.podcast.title}</p>
                          <span
                            className="inline-flex flex-shrink-0 items-center gap-0.5 rounded-full bg-primary text-primary-foreground px-1.5 py-0.5 text-[10px] font-semibold"
                            aria-label="購読中"
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            購読中
                          </span>
                        </div>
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
              </Link>
            ))}
          </div>
          <ClientPagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
