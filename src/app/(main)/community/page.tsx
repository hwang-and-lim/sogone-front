import type { Metadata } from "next";
import { Suspense } from "react";
import { CommunityView } from "@/features/community/components/CommunityView";
import { PostsSkeleton } from "@/features/community/components/PostItem";

export const metadata: Metadata = {
  title: "커뮤니티",
};

// 주소의 조건(종류·장르·정렬)은 브라우저에서 읽어요
export default function CommunityPage() {
  return (
    <Suspense fallback={<PostsSkeleton />}>
      <CommunityView />
    </Suspense>
  );
}
