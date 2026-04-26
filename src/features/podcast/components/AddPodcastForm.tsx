"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/common/FormError";
import { toast } from "sonner";

const addPodcastSchema = z.object({
  rssUrl: z
    .string()
    .url("有効なURLを入力してください")
    .refine((v) => v.startsWith("https://"), {
      message: "HTTPS の RSS フィードのみ追加できます",
    }),
});

type AddPodcastFormData = z.infer<typeof addPodcastSchema>;

export function AddPodcastForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddPodcastFormData>({
    resolver: zodResolver(addPodcastSchema),
  });

  const onSubmit = async (data: AddPodcastFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/podcasts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "ポッドキャストの追加に失敗しました");
      }

      const result = await response.json();
      toast.success("ポッドキャストを追加しました");
      router.push(`/podcasts/${result.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "エラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="rssUrl">RSS フィード URL</Label>
        <Input
          id="rssUrl"
          type="url"
          placeholder="https://example.com/feed.xml"
          {...register("rssUrl")}
          disabled={isLoading}
        />
        {errors.rssUrl && <FormError message={errors.rssUrl.message} />}
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "追加中..." : "追加"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          キャンセル
        </Button>
      </div>
    </form>
  );
}
