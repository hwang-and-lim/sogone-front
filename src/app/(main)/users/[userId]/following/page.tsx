import type { Metadata } from "next";
import { Suspense } from "react";
import { RowsSkeleton } from "@/features/explore/components/items";
import { FollowListView } from "@/features/users/components/FollowListView";

export const metadata: Metadata = {
  title: "팔로잉",
};

// userId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function FollowingPage({ params }: PageProps<"/users/[userId]/following">) {
  return (
    <Suspense fallback={<RowsSkeleton label="목록을 불러오는 중" />}>
      {params.then(({ userId }) => (
        <FollowListView key={userId} user={userId} kind="following" />
      ))}
    </Suspense>
  );
}
