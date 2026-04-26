"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BackLink } from "@/components/common/BackLink";
import { toast } from "sonner";
import Link from "next/link";
import { Lock } from "lucide-react";

export default function NewPlaylistPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403) {
          setPlanError(data.error);
        } else {
          toast.error(data.error ?? "作成に失敗しました");
        }
        return;
      }

      toast.success("プレイリストを作成しました");
      router.push("/playlists");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg pb-8">
      <BackLink href="/playlists" label="プレイリストに戻る" />
      <h1 className="text-2xl font-bold mb-6">新しいプレイリスト</h1>

      {planError ? (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Lock className="h-5 w-5 text-primary" />
              プランのアップグレードが必要です
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{planError}</p>
            <Button asChild>
              <Link href="/settings/billing">プランを確認する</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">プレイリスト名</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例: お気に入りのエピソード"
                  maxLength={100}
                  required
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={isSubmitting || !name.trim()}>
                  {isSubmitting ? "作成中..." : "作成する"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  キャンセル
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
