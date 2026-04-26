import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getPodcasts, getGenres } from "@/features/podcast/server/queries";
import { PodcastGrid } from "@/features/podcast/components/PodcastGrid";
import { PodcastFilters } from "@/components/common/PodcastFilters";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export const metadata = {
  title: "探索",
  description: "新しいポッドキャストを見つける",
};

interface ExplorePageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const params = await searchParams;
  const search = params.search || "";
  const category = params.category || "";
  const sort = params.sort || "latest";
  const page = parseInt(params.page || "1", 10);

  const [{ podcasts, totalPages }, genres] = await Promise.all([
    getPodcasts({ search, category, sort, page }),
    getGenres(),
  ]);

  const categories = genres.map((g) => ({ id: g.id, name: g.name }));

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">探索</h1>
          <p className="text-muted-foreground">新しいポッドキャストを見つける</p>
        </div>
        <Button asChild>
          <Link href="/podcasts/add">
            <Plus className="h-4 w-4 mr-2" />
            ポッドキャストを追加
          </Link>
        </Button>
      </div>

      <Suspense fallback={<div>読み込み中...</div>}>
        <PodcastFilters
          search={search}
          onSearchChange={() => {}}
          category={category}
          onCategoryChange={() => {}}
          sortBy={sort}
          onSortChange={() => {}}
          categories={categories}
        />
      </Suspense>

      <div className="mt-6">
        <PodcastGrid podcasts={podcasts} totalPages={totalPages} currentPage={page} />
      </div>
    </div>
  );
}
