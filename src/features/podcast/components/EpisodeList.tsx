"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Play, Pause, Bookmark, Heart, MessageCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ClientPagination } from "@/components/common/ClientPagination";
import { usePlayerStore } from "@/lib/stores/player-store";
import { createBookmark } from "@/features/podcast/server/bookmark-actions";
import {
  createEpisodeComment,
  deleteEpisodeComment,
  listEpisodeComments,
  toggleEpisodeReaction,
  type EpisodeCommentItem,
} from "@/features/podcast/server/episode-engagement-actions";

interface Episode {
  id: string;
  title: string;
  description: string | null;
  audioUrl: string;
  duration: number | null;
  pubDate: Date;
  episodeNumber: number | null;
  seasonNumber: number | null;
  _count?: { reactions: number; comments: number };
}

interface EpisodeListProps {
  episodes: Episode[];
  podcastId: string;
  podcastTitle: string;
  myReactionEpisodeIds?: string[];
  currentUserId: string;
}

const PAGE_SIZE = 10;

function formatDuration(seconds: number | null): string {
  if (!seconds) return "";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}時間${minutes}分`;
  }
  return `${minutes}分`;
}

type ReactionState = { active: boolean; count: number };
type CommentsState = { items: EpisodeCommentItem[]; loaded: boolean; loading: boolean };

export function EpisodeList({
  episodes,
  podcastId,
  podcastTitle,
  myReactionEpisodeIds = [],
  currentUserId,
}: EpisodeListProps) {
  const [page, setPage] = useState(1);
  const [bookmarkingId, setBookmarkingId] = useState<string | null>(null);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<string | null>(null);

  const initialReactions: Record<string, ReactionState> = {};
  for (const ep of episodes) {
    initialReactions[ep.id] = {
      active: myReactionEpisodeIds.includes(ep.id),
      count: ep._count?.reactions ?? 0,
    };
  }
  const [reactions, setReactions] = useState<Record<string, ReactionState>>(initialReactions);
  const [comments, setComments] = useState<Record<string, CommentsState>>({});
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>(() => {
    const m: Record<string, number> = {};
    for (const ep of episodes) m[ep.id] = ep._count?.comments ?? 0;
    return m;
  });

  const setEpisode = usePlayerStore((s) => s.setEpisode);
  const clearEpisode = usePlayerStore((s) => s.clearEpisode);
  const currentEpisodeId = usePlayerStore((s) => s.currentEpisode?.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  if (episodes.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        エピソードがありません
      </div>
    );
  }

  const totalPages = Math.ceil(episodes.length / PAGE_SIZE);
  const paged = episodes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleBookmark = async (episode: Episode) => {
    setBookmarkingId(episode.id);
    const result = await createBookmark({ episodeId: episode.id, position: 0 });
    setBookmarkingId(null);
    if (result.success) toast.success("ブックマークしました");
    else toast.error(result.error);
  };

  const handlePlay = (episode: Episode) => {
    if (currentEpisodeId === episode.id && isPlaying) {
      clearEpisode();
      return;
    }
    setEpisode({
      id: episode.id,
      title: episode.title,
      audioUrl: episode.audioUrl,
      podcastTitle,
      podcastId,
      duration: episode.duration ?? undefined,
    });
  };

  const handleReaction = async (episodeId: string) => {
    const prev = reactions[episodeId] ?? { active: false, count: 0 };
    // Optimistic
    setReactions((r) => ({
      ...r,
      [episodeId]: { active: !prev.active, count: prev.count + (prev.active ? -1 : 1) },
    }));
    const result = await toggleEpisodeReaction({ episodeId, type: "heart" });
    if (!result.success) {
      // rollback
      setReactions((r) => ({ ...r, [episodeId]: prev }));
      toast.error(result.error);
      return;
    }
    setReactions((r) => ({ ...r, [episodeId]: result.data }));
  };

  const toggleComments = async (episodeId: string) => {
    if (openComments === episodeId) {
      setOpenComments(null);
      return;
    }
    setOpenComments(episodeId);
    if (!comments[episodeId]?.loaded) {
      setComments((c) => ({ ...c, [episodeId]: { items: [], loaded: false, loading: true } }));
      const result = await listEpisodeComments(episodeId);
      if (result.success) {
        setComments((c) => ({ ...c, [episodeId]: { items: result.data, loaded: true, loading: false } }));
      } else {
        setComments((c) => ({ ...c, [episodeId]: { items: [], loaded: false, loading: false } }));
        toast.error(result.error);
      }
    }
  };

  const handleSubmitComment = async (episodeId: string) => {
    const content = (commentInputs[episodeId] ?? "").trim();
    if (!content) return;
    setSubmittingComment(episodeId);
    const result = await createEpisodeComment({ episodeId, content });
    setSubmittingComment(null);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setCommentInputs((m) => ({ ...m, [episodeId]: "" }));
    setComments((c) => ({
      ...c,
      [episodeId]: {
        items: [result.data, ...(c[episodeId]?.items ?? [])],
        loaded: true,
        loading: false,
      },
    }));
    setCommentCounts((m) => ({ ...m, [episodeId]: (m[episodeId] ?? 0) + 1 }));
  };

  const handleDeleteComment = async (episodeId: string, commentId: string) => {
    const result = await deleteEpisodeComment(commentId);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setComments((c) => ({
      ...c,
      [episodeId]: {
        items: (c[episodeId]?.items ?? []).filter((x) => x.id !== commentId),
        loaded: true,
        loading: false,
      },
    }));
    setCommentCounts((m) => ({ ...m, [episodeId]: Math.max(0, (m[episodeId] ?? 1) - 1) }));
  };

  return (
    <div className="space-y-4">
      {paged.map((episode) => {
        const reaction = reactions[episode.id] ?? { active: false, count: 0 };
        const commentCount = commentCounts[episode.id] ?? 0;
        const expanded = openComments === episode.id;
        const commentState = comments[episode.id];

        return (
          <Card key={episode.id}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Button
                  size="icon"
                  className="flex-shrink-0"
                  onClick={() => handlePlay(episode)}
                  aria-label={
                    currentEpisodeId === episode.id && isPlaying ? "停止" : "再生"
                  }
                >
                  {currentEpisodeId === episode.id && isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{episode.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {episode.seasonNumber && episode.episodeNumber && (
                          <span>S{episode.seasonNumber}E{episode.episodeNumber}</span>
                        )}
                        {episode.duration && (
                          <>
                            {episode.seasonNumber && episode.episodeNumber && <span>•</span>}
                            <span>{formatDuration(episode.duration)}</span>
                          </>
                        )}
                        <span>•</span>
                        <span>
                          {formatDistanceToNow(new Date(episode.pubDate), {
                            addSuffix: true,
                            locale: ja,
                          })}
                        </span>
                      </div>
                    </div>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="flex-shrink-0"
                      onClick={() => handleBookmark(episode)}
                      disabled={bookmarkingId === episode.id}
                      aria-label="ブックマーク"
                    >
                      <Bookmark className="h-4 w-4" />
                    </Button>
                  </div>

                  {episode.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {episode.description}
                    </p>
                  )}

                  {/* Engagement bar */}
                  <div className="flex items-center gap-1 mt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleReaction(episode.id)}
                      aria-label={reaction.active ? "リアクション取り消し" : "リアクション"}
                      aria-pressed={reaction.active}
                    >
                      <Heart
                        className={`h-4 w-4 mr-1 ${reaction.active ? "fill-current text-red-500" : ""}`}
                      />
                      {reaction.count}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleComments(episode.id)}
                      aria-expanded={expanded}
                      aria-controls={`comments-${episode.id}`}
                    >
                      <MessageCircle className="h-4 w-4 mr-1" />
                      {commentCount}
                    </Button>
                  </div>

                  {expanded && (
                    <div id={`comments-${episode.id}`} className="mt-4 space-y-3 border-t pt-4">
                      {/* Comment input */}
                      <div className="flex gap-2">
                        <textarea
                          value={commentInputs[episode.id] ?? ""}
                          onChange={(e) =>
                            setCommentInputs((m) => ({ ...m, [episode.id]: e.target.value }))
                          }
                          placeholder="コメントを書く"
                          rows={2}
                          className="flex-1 rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                          maxLength={1000}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleSubmitComment(episode.id)}
                          disabled={
                            submittingComment === episode.id ||
                            !(commentInputs[episode.id] ?? "").trim()
                          }
                        >
                          投稿
                        </Button>
                      </div>

                      {/* Comments list */}
                      {commentState?.loading ? (
                        <p className="text-sm text-muted-foreground">読み込み中...</p>
                      ) : commentState?.items.length === 0 ? (
                        <p className="text-sm text-muted-foreground">まだコメントがありません</p>
                      ) : (
                        <div className="space-y-3">
                          {commentState?.items.map((c) => (
                            <div key={c.id} className="flex gap-3">
                              <Link
                                href={`/users/${c.user.id}`}
                                className="flex-shrink-0"
                                aria-label={`${c.user.name ?? "ユーザー"} のプロフィール`}
                              >
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src={c.user.image ?? undefined} alt="" />
                                  <AvatarFallback>
                                    {c.user.name?.charAt(0).toUpperCase() ?? "U"}
                                  </AvatarFallback>
                                </Avatar>
                              </Link>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <Link
                                    href={`/users/${c.user.id}`}
                                    className="text-sm font-medium hover:underline truncate"
                                  >
                                    {c.user.name ?? "ユーザー"}
                                  </Link>
                                  <span className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(new Date(c.createdAt), {
                                      addSuffix: true,
                                      locale: ja,
                                    })}
                                  </span>
                                  {c.user.id === currentUserId && (
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="h-6 w-6 ml-auto"
                                      onClick={() => handleDeleteComment(episode.id, c.id)}
                                      aria-label="コメント削除"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  )}
                                </div>
                                <p className="text-sm whitespace-pre-wrap mt-0.5">{c.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
      <ClientPagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
