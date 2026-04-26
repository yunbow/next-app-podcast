"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { ClientPagination } from "@/components/common/ClientPagination";

type UserItem = {
  id: string;
  username: string | null;
  name: string | null;
  image: string | null;
};

const PAGE_SIZE = 10;

function getImageUrl(src: string | null): string | undefined {
  if (!src) return undefined;
  if (src.startsWith("data:") || src.startsWith("http")) return src;
  if (src.startsWith("/uploads/")) return `/api/images${src.replace("/uploads/", "/")}`;
  return src;
}

export function UserList({ users, emptyMessage }: { users: UserItem[]; emptyMessage: string }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(users.length / PAGE_SIZE);
  const paged = users.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (users.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          {emptyMessage}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {paged.map((u) => (
          <Link key={u.id} href={`/users/${u.id}`} className="block">
            <Card className="hover:bg-accent transition-colors">
              <CardContent className="pt-3 pb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={getImageUrl(u.image)} alt="" />
                    <AvatarFallback>{u.name?.[0]?.toUpperCase() ?? "U"}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{u.name ?? "ユーザー"}</p>
                    {u.username && (
                      <p className="text-xs text-muted-foreground truncate">@{u.username}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <ClientPagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </>
  );
}
