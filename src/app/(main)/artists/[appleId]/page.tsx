import type { Metadata } from "next";
import { Suspense } from "react";
import { ArtistDetailSkeleton, ArtistDetailView } from "@/features/artists/components/ArtistDetailView";

export const metadata: Metadata = {
  title: "아티스트",
};

// appleId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function ArtistPage({ params }: PageProps<"/artists/[appleId]">) {
  return (
    <Suspense fallback={<ArtistDetailSkeleton />}>
      {params.then(({ appleId }) => (
        <ArtistDetailView key={appleId} appleId={appleId} />
      ))}
    </Suspense>
  );
}
