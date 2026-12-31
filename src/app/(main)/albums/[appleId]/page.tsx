import type { Metadata } from "next";
import { Suspense } from "react";
import { AlbumDetailSkeleton } from "@/features/albums/components/AlbumDetailSkeleton";
import { AlbumDetailView } from "@/features/albums/components/AlbumDetailView";

export const metadata: Metadata = {
  title: "앨범",
};

// appleId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function AlbumPage({ params }: PageProps<"/albums/[appleId]">) {
  return (
    <Suspense fallback={<AlbumDetailSkeleton />}>
      {params.then(({ appleId }) => (
        <AlbumDetailView key={appleId} appleId={appleId} />
      ))}
    </Suspense>
  );
}
