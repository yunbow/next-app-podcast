import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserStats } from "@/features/podcast/server/stats-queries";
import { StatsOverview } from "@/features/podcast/components/StatsOverview";
import { ListeningChart } from "@/features/podcast/components/ListeningChart";
import { TopPodcasts } from "@/features/podcast/components/TopPodcasts";
import { TopGenres } from "@/features/podcast/components/TopGenres";

export const metadata = {
  title: "視聴統計",
  description: "あなたの視聴データを確認",
};

export default async function StatsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const stats = await getUserStats(session.user.id);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">視聴統計</h1>
        <p className="text-muted-foreground">あなたの視聴データを確認</p>
      </div>

      <div className="space-y-8">
        <StatsOverview stats={stats.overview} />
        <ListeningChart data={stats.dailyListening} />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopPodcasts podcasts={stats.topPodcasts} />
          <TopGenres genres={stats.topGenres} />
        </div>
      </div>
    </div>
  );
}
