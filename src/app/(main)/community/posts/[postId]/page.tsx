import type { Metadata } from "next";
import { Suspense } from "react";
import { PostSkeleton, PostView } from "@/features/community/components/PostView";

export const metadata: Metadata = {
  title: "글",
};

// postId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function PostPage({ params }: PageProps<"/community/posts/[postId]">) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      {params.then(({ postId }) => (
        <PostView key={postId} postId={postId} />
      ))}
    </Suspense>
  );
}
