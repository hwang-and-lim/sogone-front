import type { Metadata } from "next";
import { Suspense } from "react";
import { EditView } from "@/features/community/components/PostForm";
import { PostSkeleton } from "@/features/community/components/PostView";

export const metadata: Metadata = {
  title: "글 고치기",
};

// postId는 요청할 때 정해져서(Cache Components) Suspense 안에서 꺼내요
export default function EditPostPage({ params }: PageProps<"/community/posts/[postId]/edit">) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      {params.then(({ postId }) => (
        <EditView key={postId} postId={postId} />
      ))}
    </Suspense>
  );
}
