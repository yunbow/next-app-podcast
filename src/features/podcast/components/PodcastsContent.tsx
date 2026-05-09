"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribePodcast } from "@/features/podcast/server/podcast-actions";
import { toast } from "sonner";

type Podcast = {
  id: string; title: string; description: string | null; author: string | null; imageUrl: string | null;
  _count: { episodes: number; subscriptions: number };
};

export function PodcastsContent({ podcasts, subscribedIds }: { podcasts: Podcast[]; subscribedIds: string[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("");
  const [subscribing, setSubscribing] = useState<string | null>(null);

  const filtered = podcasts.filter((p) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return p.title.toLowerCase().includes(q) || p.author?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q);
  });

  const handleSubscribe = async (podcastId: string) => {
    setSubscribing(podcastId);
    const result = await subscribePodcast({ podcastId });
    setSubscribing(null);
    if (result.success) { toast.success("購読しました"); router.refresh(); }
    else { toast.error(result.error); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">ポッドキャスト</h1>
      <Input placeholder="タイトル、作者で検索..." value={filter} onChange={(e) => setFilter(e.target.value)} />

      {filtered.length === 0 ? (
        <Card><CardContent className="pt-6 text-center text-muted-foreground">{filter ? "検索結果がありません" : "ポッドキャストがまだありません"}</CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((p) => (
            <Card key={p.id}>
              <CardContent className="pt-4 pb-4">
                <div className="flex gap-3">
                  {p.imageUrl && <Image src={p.imageUrl} alt="" width={64} height={64} className="rounded object-cover flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{p.title}</p>
                    {p.author && <p className="text-xs text-muted-foreground">{p.author}</p>}
                    {p.description && <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{p.description}</p>}
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground">{p._count.episodes}エピソード · {p._count.subscriptions}購読者</span>
                      {subscribedIds.includes(p.id) ? (
                        <span className="text-xs text-primary font-medium">購読中</span>
                      ) : (
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => handleSubscribe(p.id)} disabled={subscribing === p.id}>
                          {subscribing === p.id ? "..." : "購読"}
                        </Button>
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
