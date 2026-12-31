import type { Metadata } from "next";
import { Suspense } from "react";
import { UserCollectionsView } from "@/features/collections/components/CollectionListViews";
import { CollectionGridSkeleton } from "@/features/collections/components/parts";

export const metadata: Metadata = {
  title: "컬렉션",
};

// userId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function UserCollectionsPage({ params }: PageProps<"/users/[userId]/collections">) {
  return (
    <Suspense fallback={<CollectionGridSkeleton />}>
      {params.then(({ userId }) => (
        <UserCollectionsView key={userId} userId={userId} />
      ))}
    </Suspense>
  );
}
