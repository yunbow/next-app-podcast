import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BackLink } from "@/components/common/BackLink";
import { UserList } from "@/features/user/components/UserList";

export const metadata = { title: "フォロワー" };

export default async function FollowersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!user) notFound();

  const follows = await prisma.follow.findMany({
    where: { followingId: user.id },
    select: {
      follower: { select: { id: true, name: true, username: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const users = follows.map((f) => f.follower);

  return (
    <div className="max-w-2xl pb-8">
      <BackLink href={`/users/${user.id}`} label="プロフィールに戻る" />
      <h1 className="text-2xl font-bold mb-2">フォロワー</h1>
      <p className="text-sm text-muted-foreground mb-6">
        <Link href={`/users/${user.id}`} className="hover:underline">{user.name ?? "ユーザー"}</Link>
        さんをフォローしているユーザー
      </p>
      <UserList users={users} emptyMessage="まだフォロワーはいません" />
    </div>
  );
}
