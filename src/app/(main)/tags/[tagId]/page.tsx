import type { Metadata } from "next";
import { Suspense } from "react";
import { RowsSkeleton } from "@/features/explore/components/items";
import { TagView } from "@/features/explore/components/TagView";

export const metadata: Metadata = {
  title: "태그",
};

// tagId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function TagPage({ params }: PageProps<"/tags/[tagId]">) {
  return (
    <Suspense fallback={<RowsSkeleton label="태그를 불러오는 중" />}>
      {params.then(({ tagId }) => (
        <TagView key={tagId} tagId={tagId} />
      ))}
    </Suspense>
  );
}
