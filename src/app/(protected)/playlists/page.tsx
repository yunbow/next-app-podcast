import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserPlaylists } from "@/features/podcast/server/playlist-queries";
import { PlaylistGrid } from "@/features/podcast/components/PlaylistGrid";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export const metadata = {
  title: "プレイリスト",
  description: "お気に入りのエピソードをまとめて管理",
};

export default async function PlaylistsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const playlists = await getUserPlaylists(session.user.id);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">プレイリスト</h1>
          <p className="text-muted-foreground">お気に入りのエピソードをまとめて管理</p>
        </div>
        <Button asChild>
          <Link href="/playlists/new">
            <Plus className="h-4 w-4 mr-2" />
            新規作成
          </Link>
        </Button>
      </div>

      <PlaylistGrid playlists={playlists} />
    </div>
  );
}
