import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserStats } from "@/features/podcast/server/stats-queries";
import { StatsOverview } from "@/features/podcast/components/StatsOverview";
import { ListeningChart } from "@/features/podcast/components/ListeningChart";
import { TopPodcasts } from "@/features/podcast/components/TopPodcasts";
import { TopGenres } from "@/features/podcast/components/TopGenres";
import { getUserPlanId } from "@/lib/stripe/plan-guards";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "視聴統計",
  description: "あなたの視聴データを確認",
};

export default async function StatsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const plan = await getUserPlanId(session.user.id);

  if (plan !== "premium") {
    return (
      <div className="pb-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">視聴統計</h1>
          <p className="text-muted-foreground">あなたの視聴データを確認</p>
        </div>
        <Card className="border-primary/30 max-w-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Premium プランが必要です
            </CardTitle>
            <CardDescription>
              視聴統計はリスニング傾向・上位ポッドキャスト・ジャンル分析など、詳細なデータを確認できる Premium 限定機能です。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/settings/billing">プランをアップグレード</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = await getUserStats(session.user.id);

  return (
    <div className="pb-8">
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
