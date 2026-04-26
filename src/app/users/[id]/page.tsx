import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileContent } from "@/features/user/components/ProfileContent";

export const metadata = { title: "プロフィール" };

export default async function UserProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, username: true, name: true, image: true, email: true, createdAt: true },
  });
  if (!user) notFound();

  const [followerCount, followingCount, subscriptions] = await Promise.all([
    prisma.follow.count({ where: { followingId: user.id } }),
    prisma.follow.count({ where: { followerId: user.id } }),
    prisma.podcastSubscription.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        podcast: {
          select: {
            id: true,
            title: true,
            author: true,
            imageUrl: true,
            _count: { select: { episodes: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  return (
    <div className="max-w-2xl pb-8">
      <ProfileContent
        user={user}
        isOwnProfile={session.user.id === user.id}
        followerCount={followerCount}
        followingCount={followingCount}
        subscriptions={subscriptions}
      />
    </div>
  );
}
