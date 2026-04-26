"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ListeningChartProps {
  data: Array<{
    date: string;
    minutes: number;
  }>;
}

export function ListeningChart({ data }: ListeningChartProps) {
  const maxMinutes = Math.max(...data.map((d) => d.minutes), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle>過去30日間の視聴時間</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Simple bar chart */}
          <div className="flex items-end justify-between gap-1 h-48">
            {data.map((day, index) => {
              const height = (day.minutes / maxMinutes) * 100;
              const isToday = index === data.length - 1;

              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center gap-1"
                >
                  <div className="w-full flex items-end justify-center h-full">
                    <div
                      className={`w-full rounded-t transition-all ${
                        isToday ? "bg-primary" : "bg-primary/60 hover:bg-primary/80"
                      }`}
                      style={{ height: `${height}%` }}
                      title={`${day.date}: ${day.minutes}分`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Date labels (show every 5 days) */}
          <div className="flex justify-between text-xs text-muted-foreground">
            {data
              .filter((_, index) => index % 5 === 0 || index === data.length - 1)
              .map((day) => (
                <span key={day.date}>
                  {new Date(day.date).toLocaleDateString("ja-JP", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              ))}
          </div>

          {/* Summary */}
          <div className="pt-4 border-t">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">
                  {data.reduce((sum, day) => sum + day.minutes, 0)}
                </p>
                <p className="text-sm text-muted-foreground">総視聴時間（分）</p>
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {Math.round(
                    data.reduce((sum, day) => sum + day.minutes, 0) / data.length
                  )}
                </p>
                <p className="text-sm text-muted-foreground">1日平均（分）</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{Math.max(...data.map((d) => d.minutes))}</p>
                <p className="text-sm text-muted-foreground">最長記録（分）</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
