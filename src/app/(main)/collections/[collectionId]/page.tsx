import type { Metadata } from "next";
import { Suspense } from "react";
import { CollectionDetailView, CollectionSkeleton } from "@/features/collections/components/CollectionDetailView";

export const metadata: Metadata = {
  title: "컬렉션",
};

// collectionId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function CollectionPage({ params }: PageProps<"/collections/[collectionId]">) {
  return (
    <Suspense fallback={<CollectionSkeleton />}>
      {params.then(({ collectionId }) => (
        <CollectionDetailView key={collectionId} id={collectionId} />
      ))}
    </Suspense>
  );
}
