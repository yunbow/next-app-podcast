"use client";

import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, ExternalLink } from "lucide-react";

interface Chapter {
  id: string;
  title: string;
  startTime: number;
  endTime: number | null;
  imageUrl: string | null;
  url: string | null;
}

interface ChapterListProps {
  chapters: Chapter[];
  currentTime: number;
  onSeek: (time: number) => void;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function ChapterList({ chapters, currentTime, onSeek }: ChapterListProps) {
  if (chapters.length === 0) {
    return null;
  }

  const getCurrentChapter = () => {
    return chapters.findIndex(
      (chapter) =>
        currentTime >= chapter.startTime &&
        (chapter.endTime === null || currentTime < chapter.endTime)
    );
  };

  const currentChapterIndex = getCurrentChapter();

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold mb-3">チャプター</h3>
      {chapters.map((chapter, index) => {
        const isActive = index === currentChapterIndex;

        return (
          <Card
            key={chapter.id}
            className={isActive ? "border-primary bg-primary/5" : ""}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                {chapter.imageUrl && (
                  <div className="w-16 h-16 flex-shrink-0 rounded overflow-hidden relative">
                    <Image
                      src={chapter.imageUrl}
                      alt={chapter.title}
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="font-medium line-clamp-2">{chapter.title}</h4>
                    <span className="text-sm text-muted-foreground whitespace-nowrap">
                      {formatTime(chapter.startTime)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant={isActive ? "default" : "outline"}
                      onClick={() => onSeek(chapter.startTime)}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      再生
                    </Button>

                    {chapter.url && (
                      <Button
                        size="sm"
                        variant="ghost"
                        asChild
                      >
                        <a
                          href={chapter.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          リンク
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
