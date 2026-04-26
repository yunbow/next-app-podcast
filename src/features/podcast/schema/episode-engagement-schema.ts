import { z } from "zod";

export const CreateEpisodeCommentSchema = z.object({
  episodeId: z.string().min(1),
  content: z.string().trim().min(1, "コメントを入力してください").max(1000, "コメントは1000文字以内で入力してください"),
});

export const ToggleEpisodeReactionSchema = z.object({
  episodeId: z.string().min(1),
  type: z.enum(["heart", "fire", "clap"]).default("heart"),
});

export type CreateEpisodeCommentInput = z.infer<typeof CreateEpisodeCommentSchema>;
export type ToggleEpisodeReactionInput = z.infer<typeof ToggleEpisodeReactionSchema>;
