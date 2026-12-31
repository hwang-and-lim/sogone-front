import type { Metadata } from "next";
import { Suspense } from "react";
import { WriteView } from "@/features/community/components/PostForm";
import { PostSkeleton } from "@/features/community/components/PostView";

export const metadata: Metadata = {
  title: "글쓰기",
};

// type은 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function WritePostPage({ searchParams }: PageProps<"/community/write">) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      {searchParams.then(({ type }) => (
        <WriteView key={String(type)} initialType={typeof type === "string" ? type : undefined} />
      ))}
    </Suspense>
  );
}
