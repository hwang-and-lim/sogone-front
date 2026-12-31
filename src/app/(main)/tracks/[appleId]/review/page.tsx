import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewFormView } from "@/features/reviews/components/ReviewFormView";
import { TrackDetailSkeleton } from "@/features/tracks/components/TrackDetailSkeleton";

export const metadata: Metadata = {
  title: "리뷰 쓰기",
};

// appleId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function WriteReviewPage({ params }: PageProps<"/tracks/[appleId]/review">) {
  return (
    <Suspense fallback={<TrackDetailSkeleton />}>
      {params.then(({ appleId }) => (
        <ReviewFormView appleId={appleId} />
      ))}
    </Suspense>
  );
}
