"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Timer, X } from "lucide-react";
import { toast } from "sonner";

interface SleepTimerProps {
  onTimerEnd: () => void;
}

const TIMER_OPTIONS = [
  { label: "5分", minutes: 5 },
  { label: "10分", minutes: 10 },
  { label: "15分", minutes: 15 },
  { label: "30分", minutes: 30 },
  { label: "45分", minutes: 45 },
  { label: "60分", minutes: 60 },
  { label: "エピソード終了後", minutes: -1 },
];

export function SleepTimer({ onTimerEnd }: SleepTimerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [endAtEpisode, setEndAtEpisode] = useState(false);

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) {
      return;
    }

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          onTimerEnd();
          toast.info("スリープタイマーが終了しました");
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [remainingSeconds, onTimerEnd]);

  const startTimer = (minutes: number) => {
    if (minutes === -1) {
      setEndAtEpisode(true);
      setRemainingSeconds(null);
      toast.success("エピソード終了後に停止します");
    } else {
      setEndAtEpisode(false);
      setRemainingSeconds(minutes * 60);
      toast.success(`${minutes}分後に停止します`);
    }
    setIsOpen(false);
  };

  const cancelTimer = () => {
    setRemainingSeconds(null);
    setEndAtEpisode(false);
    toast.info("スリープタイマーをキャンセルしました");
  };

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const isActive = remainingSeconds !== null || endAtEpisode;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant={isActive ? "default" : "ghost"}
          className="relative"
        >
          <Timer className="h-4 w-4" />
          {remainingSeconds !== null && (
            <span className="ml-1 text-xs">{formatTime(remainingSeconds)}</span>
          )}
          {endAtEpisode && <span className="ml-1 text-xs">EP</span>}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>スリープタイマー</DialogTitle>
          <DialogDescription>
            指定した時間後に自動的に再生を停止します
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {isActive && (
            <div className="p-4 bg-primary/10 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">タイマー作動中</p>
                  <p className="text-sm text-muted-foreground">
                    {endAtEpisode
                      ? "エピソード終了後に停止"
                      : `残り ${formatTime(remainingSeconds!)}`}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={cancelTimer}>
                  <X className="h-4 w-4 mr-1" />
                  キャンセル
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {TIMER_OPTIONS.map((option) => (
              <Button
                key={option.label}
                variant="outline"
                onClick={() => startTimer(option.minutes)}
                className="h-auto py-3"
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
