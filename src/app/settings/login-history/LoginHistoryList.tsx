"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Monitor, Clock } from "lucide-react";
import { ClientPagination } from "@/components/common/ClientPagination";

type SessionItem = { id: string; expires: Date };

const PAGE_SIZE = 10;

export function LoginHistoryList({ sessions }: { sessions: SessionItem[] }) {
  const [page, setPage] = useState(1);

  if (sessions.length === 0) {
    return <p className="text-muted-foreground">ログイン履歴はありません</p>;
  }

  const totalPages = Math.ceil(sessions.length / PAGE_SIZE);
  const paged = sessions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <div className="space-y-4">
        {paged.map((s) => (
          <div key={s.id} className="flex items-start gap-3 py-3 border-b last:border-b-0">
            <div className="mt-0.5 text-muted-foreground"><Monitor className="h-5 w-5" /></div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">セッション</div>
              <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />有効期限: {format(s.expires, "yyyy/MM/dd HH:mm")}
              </div>
            </div>
          </div>
        ))}
      </div>
      <ClientPagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </>
  );
}
