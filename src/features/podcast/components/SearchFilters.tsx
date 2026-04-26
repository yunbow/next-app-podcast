"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PodcastFilters } from "@/components/common/PodcastFilters";

interface SearchFiltersProps {
  search: string;
  category: string;
  sort: string;
  categories: Array<{ id: string; name: string }>;
}

export function SearchFilters({ search, category, sort, categories }: SearchFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const update = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // Reset pagination when filters change
    params.delete("page");
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/search?${qs}` : "/search");
    });
  };

  return (
    <PodcastFilters
      search={search}
      onSearchChange={(value) => update("search", value)}
      category={category}
      onCategoryChange={(value) => update("category", value)}
      sortBy={sort}
      onSortChange={(value) => update("sort", value)}
      categories={categories}
    />
  );
}
