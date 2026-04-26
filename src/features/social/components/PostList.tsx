"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ClientPagination } from "@/components/common/ClientPagination";

interface Post {
  id: string;
  content: string;
  visibility: string;
  createdAt: Date;
  authorId: string;
  author: {
    id: string;
    name: string | null;
    image: string | null;
  };
  _count: {
    comments: number;
    reactions: number;
  };
}

interface PostListProps {
  posts: Post[];
  currentUserId: string;
}

const PAGE_SIZE = 10;

export function PostList({ posts }: PostListProps) {
  const [page, setPage] = useState(1);

  if (posts.length === 0) {
    return (
      <EmptyState
        title="投稿がありません"
        message="フォローしているユーザーの投稿がここに表示されます"
      />
    );
  }

  const totalPages = Math.ceil(posts.length / PAGE_SIZE);
  const paged = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-4">
      {paged.map((post) => (
        <Card key={post.id}>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={post.author.image || undefined} />
                <AvatarFallback>
                  {post.author.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{post.author.name || "Unknown User"}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(post.createdAt), {
                    addSuffix: true,
                    locale: ja,
                  })}
                  {post.visibility !== "public" && (
                    <span className="ml-2">• {post.visibility === "followers" ? "フォロワー限定" : "非公開"}</span>
                  )}
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pb-3">
            <p className="whitespace-pre-wrap">{post.content}</p>
          </CardContent>

          <CardFooter className="pt-0 gap-4">
            <Button variant="ghost" size="sm">
              <Heart className="h-4 w-4 mr-1" />
              {post._count.reactions}
            </Button>
            <Button variant="ghost" size="sm">
              <MessageCircle className="h-4 w-4 mr-1" />
              {post._count.comments}
            </Button>
          </CardFooter>
        </Card>
      ))}
      <ClientPagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
