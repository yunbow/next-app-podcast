"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TopGenresProps {
  genres: Array<{
    genre: {
      id: string;
      name: string;
    };
    totalMinutes: number;
    episodeCount: number;
  }>;
}

export function TopGenres({ genres }: TopGenresProps) {
  if (genres.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>よく聴くジャンル</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            データがありません
          </p>
        </CardContent>
      </Card>
    );
  }

  const maxMinutes = Math.max(...genres.map((g) => g.totalMinutes));

  return (
    <Card>
      <CardHeader>
        <CardTitle>よく聴くジャンル</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {genres.map((item, index) => {
            const percentage = (item.totalMinutes / maxMinutes) * 100;

            return (
              <div key={item.genre.id} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-muted-foreground">
                      {index + 1}.
                    </span>
                    <span className="font-medium">{item.genre.name}</span>
                  </div>
                  <span className="text-muted-foreground">
                    {item.totalMinutes}分
                  </span>
                </div>

                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <p className="text-xs text-muted-foreground">
                  {item.episodeCount}エピソード
                </p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
