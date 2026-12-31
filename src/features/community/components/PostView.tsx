"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { DetailError } from "@/components/ui/DetailError";
import { ExternalIcon } from "@/components/ui/icons";
import { LikeButton } from "@/components/ui/LikeButton";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { MoreMenu } from "@/features/moderation/components/MoreMenu";
import { showReported, useHiddenBy } from "@/features/moderation/hidden";
import { getUserProfile } from "@/features/users/api";
import { FollowButton } from "@/features/users/components/parts";
import { useAsync } from "@/hooks/useAsync";
import { timeAgo } from "@/lib/date";
import { deletePost, getPost, setPostLike } from "../api";
import { communityErrorMessage } from "../errors";
import type { PostDetail } from "../types";
import { CommentSection } from "./CommentSection";
import { DeleteModal } from "./DeleteModal";
import { AttachmentList, typeLabel, WishlistAllButton } from "./parts";

/** 글 상세 (디자인: w-20-post, m-20-post) */
export function PostView({ postId }: { postId: string }) {
  const post = useAsync(useCallback(() => getPost(postId), [postId]));
  if (post.status === "loading") return <PostSkeleton />;
  if (post.status === "error") {
    return (
      <DetailError error={post.error} notFoundCode="POST_NOT_FOUND" notFoundTitle="지워졌거나 볼 수 없는 글이에요" failedTitle="글을 불러오지 못했어요" />
    );
  }
  return <Post post={post.data} />;
}

/** 신고했거나 차단한 사용자의 글. 신고한 글은 다시 볼 수 있어요 */
function HiddenPost({ post, by }: { post: PostDetail; by: "REPORT" | "BLOCK" }) {
  return (
    <section className="flex min-h-80 flex-col items-center justify-center gap-6 text-center">
      <p className="text-xl font-bold">{by === "REPORT" ? "신고해서 숨긴 글이에요" : "차단한 사용자의 글이에요"}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {by === "REPORT" && (
          <Button variant="glass" onClick={() => showReported("POST", post.postId)}>
            다시 보기
          </Button>
        )}
        <Link href={`/community?type=${post.type}`} prefetch={false} className="inline-flex h-[52px] items-center rounded-full bg-accent px-6 text-[15px] font-bold text-white">
          커뮤니티로
        </Link>
      </div>
    </section>
  );
}

function Post({ post }: { post: PostDetail }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const { postId, user, genre, tags, attachments } = post;
  const by = useHiddenBy()("POST", postId, user.userId);
  if (by) return <HiddenPost post={post} by={by} />;
  const albums = attachments.some((item) => item.kind === "ALBUM");

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
      <Link href={`/community?type=${post.type}`} prefetch={false} className="flex h-12 items-center self-start text-sm text-ink-sub hover:text-ink">
        ← 커뮤니티
      </Link>

      {post.status === "BLINDED" && (
        <p className="glass rounded-[20px] p-4 text-[15px]">신고가 쌓여 가려진 글이에요. 확인이 끝날 때까지 다른 사람에게 보이지 않아요.</p>
      )}

      <article className="flex flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <Link href={`/users/${user.userId}`} prefetch={false} className="group flex min-w-0 items-center gap-2">
              <UserAvatar user={user} className="size-12 text-[15px]" />
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold group-hover:underline">{user.nickname}</span>
                <span className="block text-[13px] text-muted">
                  {genre && `${genre.name} `}
                  {typeLabel(post.type)}, <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
                </span>
              </span>
            </Link>
            {post.isMine ? (
              <div className="flex shrink-0 gap-2">
                <Link href={`/community/posts/${postId}/edit`} prefetch={false} className="flex h-12 min-w-12 items-center justify-center text-sm text-ink-sub hover:text-ink">
                  고치기
                </Link>
                <button type="button" onClick={() => setDeleting(true)} className="h-12 min-w-12 text-sm text-ink-sub hover:text-ink">
                  지우기
                </button>
              </div>
            ) : (
              <div className="flex shrink-0 items-center gap-4">
                <AuthorFollow userId={user.userId} nickname={user.nickname} />
                <MoreMenu target={{ type: "POST", id: postId, user, preview: post.title }} />
              </div>
            )}
          </div>
          <h1 className="text-2xl leading-snug font-extrabold tracking-tight break-words sm:text-[32px]">{post.title}</h1>
        </header>

        <p className="text-base leading-relaxed break-words whitespace-pre-line">{post.body}</p>

        {tags.length > 0 && (
          <ul aria-label="태그" className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag.id} className="max-w-full">
                <Link
                  href={`/community?${new URLSearchParams({ type: post.type, sort: "LATEST", tag: tag.name })}`}
                  prefetch={false}
                  className="glass flex h-12 items-center rounded-full px-4 text-[13px] font-semibold hover:bg-white/70"
                >
                  <span className="truncate">#{tag.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {attachments.length > 0 && (
          <section aria-labelledby="attachments-title" className="glass-card rounded-[20px] px-4 py-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <h2 id="attachments-title" className="flex h-12 items-center text-[15px] font-bold">
                {post.type === "RECOMMEND" ? "추천 " : "첨부한 "}
                {albums ? "음악" : "곡"} {attachments.length}
              </h2>
              <WishlistAllButton postId={postId} attachments={attachments} label="전부 담기" />
            </div>
            <AttachmentList attachments={attachments} />
          </section>
        )}

        <div className="flex items-center gap-6 border-b border-line pb-4">
          <LikeButton liked={post.likedByMe} count={post.likeCount} onToggle={(liked) => setPostLike(postId, liked)} errorMessage={communityErrorMessage} />
          <ShareButton title={post.title} />
        </div>
      </article>

      <CommentSection post={post} />

      <DeleteModal
        open={deleting}
        title="글 지우기"
        message="이 글을 지울까요? 댓글도 함께 보이지 않게 되고, 되돌릴 수 없어요."
        onClose={() => setDeleting(false)}
        onDelete={async () => {
          await deletePost(postId);
          router.replace(`/community?type=${post.type}&sort=LATEST`);
        }}
      />
    </div>
  );
}

/** 글 응답에 팔로우 여부가 없어서 글쓴이의 프로필에서 확인해요. 못 불러오면 버튼을 숨겨요 */
function AuthorFollow({ userId, nickname }: { userId: number; nickname: string }) {
  const profile = useAsync(useCallback(() => getUserProfile(String(userId)), [userId]));
  if (!profile.data || profile.data.isMe) return null;
  return <FollowButton userId={userId} nickname={nickname} following={profile.data.isFollowing} />;
}

function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  const share = async () => {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("링크를 복사했어요");
      }
    } catch (cause) {
      // 공유 창을 그냥 닫은 것은 오류가 아니에요
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setMessage("공유하지 못했어요. 주소창의 링크를 복사해 주세요");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={share} className="inline-flex h-12 min-w-12 items-center gap-2 text-[13px] text-muted hover:text-ink">
        <ExternalIcon className="size-4" />
        공유
      </button>
      <p role="status" className="text-[13px] text-ink-sub">
        {message}
      </p>
    </div>
  );
}

export function PostSkeleton() {
  return (
    <SkeletonGroup label="글을 불러오는 중" className="mx-auto flex w-full max-w-[760px] flex-col gap-6 pt-[72px]">
      <div className="flex items-center gap-2">
        <SkeletonBox className="size-12 rounded-full" />
        <SkeletonBox className="h-4 w-32 rounded" />
      </div>
      <SkeletonBox className="h-9 w-3/4 rounded" />
      <SkeletonBox className="h-24 w-full rounded" />
      <SkeletonBox className="h-56 w-full rounded-[20px]" />
    </SkeletonGroup>
  );
}
