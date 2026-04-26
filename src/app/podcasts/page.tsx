import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PodcastsContent } from "@/features/podcast/components/PodcastsContent";

export const metadata = { title: "ポッドキャスト | Podcast" };

export default async function PodcastsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const podcasts = await prisma.podcast.findMany({
    select: {
      id: true, title: true, description: true, author: true, imageUrl: true,
      _count: { select: { episodes: true, subscriptions: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const subscribedIds = (await prisma.podcastSubscription.findMany({
    where: { userId: session.user.id },
    select: { podcastId: true },
  })).map((s) => s.podcastId);

  return (
    <div className="container max-w-4xl py-6">
      <PodcastsContent podcasts={podcasts} subscribedIds={subscribedIds} />
    </div>
  );
}
