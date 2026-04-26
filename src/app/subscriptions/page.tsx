import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SubscriptionsContent } from "@/features/subscription/components/SubscriptionsContent";

export const metadata = { title: "購読中 | Podcast" };

export default async function SubscriptionsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const subscriptions = await prisma.podcastSubscription.findMany({
    where: { userId: session.user.id },
    select: {
      id: true, createdAt: true,
      podcast: {
        select: {
          id: true, title: true, description: true, author: true, imageUrl: true,
          _count: { select: { episodes: true } },
          episodes: { select: { pubDate: true }, orderBy: { pubDate: "desc" }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container max-w-4xl py-6">
      <SubscriptionsContent subscriptions={subscriptions} />
    </div>
  );
}
