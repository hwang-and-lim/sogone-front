import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileSkeleton, ProfileView } from "@/features/users/components/ProfileView";

export const metadata: Metadata = {
  title: "프로필",
};

// userId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function UserPage({ params }: PageProps<"/users/[userId]">) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      {params.then(({ userId }) => (
        <ProfileView key={userId} user={userId} />
      ))}
    </Suspense>
  );
}
