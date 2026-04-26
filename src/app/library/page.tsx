import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LibraryContent } from "@/features/library/components/LibraryContent";

export const metadata = { title: "ライブラリ | Podcast" };

export default async function LibraryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [bookmarks, history] = await Promise.all([
    prisma.bookmark.findMany({
      where: { userId: session.user.id },
      select: {
        id: true, position: true, note: true, createdAt: true,
        episode: {
          select: {
            id: true, title: true, duration: true, audioUrl: true,
            podcast: { select: { id: true, title: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.playHistory.findMany({
      where: { userId: session.user.id },
      select: {
        id: true, playedAt: true, position: true,
        episode: {
          select: {
            id: true, title: true, duration: true, audioUrl: true,
            podcast: { select: { id: true, title: true } },
          },
        },
      },
      orderBy: { playedAt: "desc" },
      take: 50,
    }),
  ]);

  return (
    <div className="max-w-4xl pb-6">
      <LibraryContent bookmarks={bookmarks} history={history} />
    </div>
  );
}
