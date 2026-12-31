import type { Metadata } from "next";
import { Suspense } from "react";
import { GenreView } from "@/features/explore/components/GenreView";
import { RowsSkeleton } from "@/features/explore/components/items";

export const metadata: Metadata = {
  title: "장르",
};

// slug는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function GenrePage({ params }: PageProps<"/genres/[slug]">) {
  return (
    <Suspense fallback={<RowsSkeleton label="장르를 불러오는 중" />}>
      {params.then(({ slug }) => (
        <GenreView key={slug} slug={decodeURIComponent(slug)} />
      ))}
    </Suspense>
  );
}
