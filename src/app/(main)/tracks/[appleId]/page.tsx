import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackDetailSkeleton } from "@/features/tracks/components/TrackDetailSkeleton";
import { TrackDetailView } from "@/features/tracks/components/TrackDetailView";

export const metadata: Metadata = {
  title: "곡",
};

// appleId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function TrackPage({ params }: PageProps<"/tracks/[appleId]">) {
  return (
    <Suspense fallback={<TrackDetailSkeleton />}>
      {params.then(({ appleId }) => (
        <TrackDetailView appleId={appleId} />
      ))}
    </Suspense>
  );
}
