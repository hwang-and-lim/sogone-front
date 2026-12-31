import type { Metadata } from "next";
import { Suspense } from "react";
import { RowsSkeleton } from "@/features/explore/components/items";
import { RatingsView } from "@/features/users/components/RatingsView";

export const metadata: Metadata = {
  title: "평가 목록",
};

// userId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function UserRatingsPage({ params }: PageProps<"/users/[userId]/ratings">) {
  return (
    <Suspense fallback={<RowsSkeleton label="평가를 불러오는 중" />}>
      {params.then(({ userId }) => (
        <RatingsView key={userId} user={userId} />
      ))}
    </Suspense>
  );
}
