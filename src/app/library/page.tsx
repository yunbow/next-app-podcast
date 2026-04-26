import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LibraryContent } from "@/features/library/components/LibraryContent";

export const metadata = { title: "ライブラリ | Podcast" };

export default async function LibraryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [playlists, bookmarks, history] = await Promise.all([
    prisma.playlist.findMany({
      where: { userId: session.user.id },
      select: {
        id: true, name: true, description: true, isPublic: true, createdAt: true,
        _count: { select: { items: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.bookmark.findMany({
      where: { userId: session.user.id },
      select: {
        id: true, position: true, note: true, createdAt: true,
        episode: {
          select: { id: true, title: true, duration: true, podcast: { select: { id: true, title: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.playHistory.findMany({
      where: { userId: session.user.id, completed: true },
      select: {
        id: true, playedAt: true,
        episode: {
          select: { id: true, title: true, duration: true, podcast: { select: { id: true, title: true } } },
        },
      },
      orderBy: { playedAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div className="container max-w-4xl py-6">
      <LibraryContent playlists={playlists} bookmarks={bookmarks} history={history} />
    </div>
  );
}
