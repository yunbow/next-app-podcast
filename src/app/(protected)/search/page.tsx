import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPodcasts, getGenres } from "@/features/podcast/server/queries";
import { PodcastGrid } from "@/features/podcast/components/PodcastGrid";
import { SearchFilters } from "@/features/podcast/components/SearchFilters";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export const metadata = {
  title: "検索",
  description: "新しいポッドキャストを見つける",
};

interface SearchPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const params = await searchParams;
  const search = params.search || "";
  const category = params.category || "";
  const sort = params.sort || "latest";
  const page = parseInt(params.page || "1", 10);

  const [{ podcasts, totalPages }, genres, subscriptions] = await Promise.all([
    getPodcasts({ search, category, sort, page }),
    getGenres(),
    prisma.podcastSubscription.findMany({
      where: { userId: session.user.id },
      select: { podcastId: true },
    }),
  ]);

  const categories = genres.map((g) => ({ id: g.id, name: g.name }));
  const subscribedIds = subscriptions.map((s) => s.podcastId);

  return (
    <div className="pb-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">検索</h1>
          <p className="text-muted-foreground">新しいポッドキャストを見つける</p>
        </div>
        <Button asChild>
          <Link href="/podcasts/add">
            <Plus className="h-4 w-4 mr-2" />
            ポッドキャストを追加
          </Link>
        </Button>
      </div>

      <SearchFilters
        search={search}
        category={category}
        sort={sort}
        categories={categories}
      />

      <div className="mt-6">
        <PodcastGrid podcasts={podcasts} totalPages={totalPages} currentPage={page} subscribedIds={subscribedIds} />
      </div>
    </div>
  );
}
