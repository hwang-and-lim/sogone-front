import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewListSkeleton, ReviewListView } from "@/features/reviews/components/ReviewListView";

export const metadata: Metadata = {
  title: "앨범 리뷰",
};

// appleId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function AlbumReviewsPage({ params }: PageProps<"/albums/[appleId]/reviews">) {
  return (
    <Suspense fallback={<ReviewListSkeleton />}>
      {params.then(({ appleId }) => (
        <ReviewListView key={appleId} target="albums" appleId={appleId} />
      ))}
    </Suspense>
  );
}
