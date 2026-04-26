import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BackLink } from "@/components/common/BackLink";
import { UserList } from "@/features/user/components/UserList";

export const metadata = { title: "フォロー中" };

export default async function FollowingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!user) notFound();

  const follows = await prisma.follow.findMany({
    where: { followerId: user.id },
    select: {
      following: { select: { id: true, name: true, username: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const users = follows.map((f) => f.following);

  return (
    <div className="max-w-2xl pb-8">
      <BackLink href={`/users/${user.id}`} label="プロフィールに戻る" />
      <h1 className="text-2xl font-bold mb-2">フォロー中</h1>
      <p className="text-sm text-muted-foreground mb-6">
        <Link href={`/users/${user.id}`} className="hover:underline">{user.name ?? "ユーザー"}</Link>
        さんがフォローしているユーザー
      </p>
      <UserList users={users} emptyMessage="まだ誰もフォローしていません" />
    </div>
  );
}
