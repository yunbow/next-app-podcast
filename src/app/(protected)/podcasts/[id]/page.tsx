import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getPodcastById } from "@/features/podcast/server/queries";
import { PodcastHeader } from "@/features/podcast/components/PodcastHeader";
import { EpisodeList } from "@/features/podcast/components/EpisodeList";
import type { Metadata } from "next";

interface PodcastPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PodcastPageProps): Promise<Metadata> {
  const { id } = await params;
  const podcast = await getPodcastById(id);

  if (!podcast) {
    return {
      title: "ポッドキャストが見つかりません",
    };
  }

  return {
    title: podcast.title,
    description: podcast.description || `${podcast.title}のエピソード一覧`,
    openGraph: {
      title: podcast.title,
      description: podcast.description || undefined,
      images: podcast.imageUrl ? [podcast.imageUrl] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: podcast.title,
      description: podcast.description || undefined,
      images: podcast.imageUrl ? [podcast.imageUrl] : [],
    },
  };
}

export default async function PodcastPage({ params }: PodcastPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const { id } = await params;
  const podcast = await getPodcastById(id, session.user.id);

  if (!podcast) {
    notFound();
  }

  return (
    <div className="pb-8">
      <PodcastHeader podcast={podcast} />
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">エピソード</h2>
        <EpisodeList
          episodes={podcast.episodes}
          podcastId={id}
          podcastTitle={podcast.title}
          myReactionEpisodeIds={podcast.myReactionEpisodeIds}
          currentUserId={session.user.id}
        />
      </div>
    </div>
  );
}
