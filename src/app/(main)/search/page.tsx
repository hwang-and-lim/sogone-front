import type { Metadata } from "next";
import { Suspense } from "react";
import { RowsSkeleton } from "@/features/explore/components/items";
import { SearchView } from "@/features/explore/components/SearchView";
import { toSearchType } from "@/features/explore/searchType";

export const metadata: Metadata = {
  title: "검색",
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

// 검색어는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense fallback={<RowsSkeleton label="검색하는 중" />}>
      {searchParams.then(({ q, type }) => (
        <SearchView q={(first(q) ?? "").trim()} type={toSearchType(first(type))} />
      ))}
    </Suspense>
  );
}
