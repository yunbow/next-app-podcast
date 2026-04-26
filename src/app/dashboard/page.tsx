import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { HomeContent } from "@/features/home/components/HomeContent";

export const metadata = { title: "ホーム | Podcast" };

export default async function HomePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [subscriptionCount, playlistCount, recentHistory, recentEpisodes] = await Promise.all([
    prisma.podcastSubscription.count({ where: { userId: session.user.id } }),
    prisma.playlist.count({ where: { userId: session.user.id } }),
    prisma.playHistory.findMany({
      where: { userId: session.user.id },
      select: {
        id: true, position: true, completed: true, playedAt: true,
        episode: {
          select: { id: true, title: true, duration: true, audioUrl: true, podcast: { select: { id: true, title: true, imageUrl: true } } },
        },
      },
      orderBy: { playedAt: "desc" },
      take: 5,
    }),
    prisma.episode.findMany({
      select: {
        id: true, title: true, description: true, duration: true, audioUrl: true, pubDate: true,
        podcast: { select: { id: true, title: true, imageUrl: true } },
      },
      orderBy: { pubDate: "desc" },
      take: 8,
    }),
  ]);

  return (
    <div className="max-w-4xl pb-6">
      <HomeContent
        userName={session.user.name || ""}
        subscriptionCount={subscriptionCount}
        playlistCount={playlistCount}
        recentHistory={recentHistory}
        recentEpisodes={recentEpisodes}
      />
    </div>
  );
}
