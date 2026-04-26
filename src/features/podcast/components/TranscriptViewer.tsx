"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, FileText } from "lucide-react";

interface TranscriptSegment {
  startTime: number;
  endTime: number;
  text: string;
}

interface TranscriptViewerProps {
  transcript: TranscriptSegment[];
  currentTime: number;
  onSeek: (time: number) => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function TranscriptViewer({ transcript, currentTime, onSeek }: TranscriptViewerProps) {
  const [searchQuery, setSearchQuery] = useState("");

  if (transcript.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">
            こ�Eエピソードにはトランスクリプトがありません
          </p>
        </CardContent>
      </Card>
    );
  }

  const filteredTranscript = searchQuery
    ? transcript.filter((segment) =>
        segment.text.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : transcript;

  const currentSegmentIndex = transcript.findIndex(
    (segment) => currentTime >= segment.startTime && currentTime < segment.endTime
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>トランスクリプト</span>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 w-64"
              />
            </div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredTranscript.map((segment, index) => {
            const isActive = index === currentSegmentIndex;
            const isMatch = searchQuery && segment.text.toLowerCase().includes(searchQuery.toLowerCase());

            return (
              <div
                key={index}
                className={`p-3 rounded cursor-pointer transition-colors ${
                  isActive
                    ? "bg-primary/10 border-l-4 border-primary"
                    : isMatch
                    ? "bg-yellow-100 dark:bg-yellow-900/20"
                    : "hover:bg-muted"
                }`}
                onClick={() => onSeek(segment.startTime)}
              >
                <div className="flex items-start gap-3">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="flex-shrink-0 h-auto py-0 px-2 text-xs"
                  >
                    {formatTime(segment.startTime)}
                  </Button>
                  <p className="text-sm flex-1">
                    {searchQuery ? (
                      <span
                        dangerouslySetInnerHTML={{
                          __html: segment.text.replace(
                            new RegExp(searchQuery, "gi"),
                            (match) => `<mark class="bg-yellow-300 dark:bg-yellow-600">${match}</mark>`
                          ),
                        }}
                      />
                    ) : (
                      segment.text
                    )}
                  </p>
                </div>
              </div>
            );
          })}

          {filteredTranscript.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              検索結果が見つかりませんでした
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
