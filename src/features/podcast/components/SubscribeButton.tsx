"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface SubscribeButtonProps {
  podcastId: string;
  isSubscribed: boolean;
}

export function SubscribeButton({ podcastId, isSubscribed: initialIsSubscribed }: SubscribeButtonProps) {
  const [isSubscribed, setIsSubscribed] = useState(initialIsSubscribed);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleSubscribe = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/podcasts/${podcastId}/subscribe`, {
        method: isSubscribed ? "DELETE" : "POST",
      });

      if (!response.ok) {
        throw new Error("購読の更新に失敗しました");
      }

      setIsSubscribed(!isSubscribed);
      toast.success(isSubscribed ? "購読を解除しました" : "購読しました");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "エラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleToggleSubscribe}
      disabled={isLoading}
      variant={isSubscribed ? "outline" : "default"}
    >
      {isLoading ? "処理中..." : isSubscribed ? "購読中" : "購読する"}
    </Button>
  );
}
