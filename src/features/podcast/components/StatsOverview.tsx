"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Headphones, Radio, TrendingUp } from "lucide-react";

interface StatsOverviewProps {
  stats: {
    totalListeningMinutes: number;
    totalEpisodes: number;
    totalPodcasts: number;
    averagePerDay: number;
  };
}

export function StatsOverview({ stats }: StatsOverviewProps) {
  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours > 0) {
      return `${hours}時間${mins}分`;
    }
    return `${mins}分`;
  };

  const statCards = [
    {
      title: "総視聴時間",
      value: formatTime(stats.totalListeningMinutes),
      icon: Clock,
      color: "text-blue-600",
    },
    {
      title: "視聴エピソード数",
      value: stats.totalEpisodes.toString(),
      icon: Headphones,
      color: "text-green-600",
    },
    {
      title: "購読ポッドキャスト",
      value: stats.totalPodcasts.toString(),
      icon: Radio,
      color: "text-purple-600",
    },
    {
      title: "1日平均",
      value: formatTime(stats.averagePerDay),
      icon: TrendingUp,
      color: "text-orange-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <Icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
