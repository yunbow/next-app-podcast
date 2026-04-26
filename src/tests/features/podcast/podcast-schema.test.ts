import { describe, it, expect } from "vitest";
import { SubscribePodcastSchema, CreatePlayHistorySchema } from "@/features/podcast/schema/podcast-schema";

describe("SubscribePodcastSchema", () => {
  it("should validate valid data", () => {
    const result = SubscribePodcastSchema.safeParse({ podcastId: "podcast-123" });
    expect(result.success).toBe(true);
  });

  it("should reject empty podcastId", () => {
    const result = SubscribePodcastSchema.safeParse({ podcastId: "" });
    expect(result.success).toBe(false);
  });
});

describe("CreatePlayHistorySchema", () => {
  it("should validate valid data", () => {
    const result = CreatePlayHistorySchema.safeParse({
      episodeId: "episode-123",
      position: 100,
      completed: false,
    });
    expect(result.success).toBe(true);
  });
});
