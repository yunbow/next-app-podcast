import { z } from "zod";

export const SubscribePodcastSchema = z.object({
  podcastId: z.string().min(1, "ポッドキャストIDは必須です"),
});

export const CreatePlayHistorySchema = z.object({
  episodeId: z.string().min(1, "エピソードIDは必須です"),
  position: z.number().int().min(0),
  completed: z.boolean().default(false),
});

export const CreateBookmarkSchema = z.object({
  episodeId: z.string().min(1, "エピソードIDは必須です"),
  position: z.number().int().min(0),
  note: z.string().max(500).optional(),
});

export const CreatePlaylistSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(false),
});

export type SubscribePodcastInput = z.infer<typeof SubscribePodcastSchema>;
export type CreatePlayHistoryInput = z.infer<typeof CreatePlayHistorySchema>;
export type CreateBookmarkInput = z.infer<typeof CreateBookmarkSchema>;
export type CreatePlaylistInput = z.infer<typeof CreatePlaylistSchema>;
