import type { Metadata } from "next";
import { Suspense } from "react";
import { RowsSkeleton } from "@/features/explore/components/items";
import { FollowListView } from "@/features/users/components/FollowListView";

export const metadata: Metadata = {
  title: "팔로워",
};

// userId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function FollowersPage({ params }: PageProps<"/users/[userId]/followers">) {
  return (
    <Suspense fallback={<RowsSkeleton label="목록을 불러오는 중" />}>
      {params.then(({ userId }) => (
        <FollowListView key={userId} user={userId} kind="followers" />
      ))}
    </Suspense>
  );
}
