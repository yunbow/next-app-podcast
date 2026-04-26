"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export function CreatePostForm() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error("投稿内容を入力してください");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content, visibility }),
      });

      if (!response.ok) {
        throw new Error("投稿に失敗しました");
      }

      setContent("");
      toast.success("投稿しました");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "エラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            placeholder="今何を聴いていますか？"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isLoading}
            rows={3}
          />

          <div className="flex items-center justify-between">
            <Select value={visibility} onValueChange={setVisibility} disabled={isLoading}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">公開</SelectItem>
                <SelectItem value="followers">フォロワー限定</SelectItem>
                <SelectItem value="private">非公開</SelectItem>
              </SelectContent>
            </Select>

            <Button type="submit" disabled={isLoading || !content.trim()}>
              {isLoading ? "投稿中..." : "投稿"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
