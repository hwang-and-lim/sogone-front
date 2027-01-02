"use client";

import Link from "next/link";
import { ChatIcon } from "@/components/ui/icons";
import { LikeButton } from "@/components/ui/LikeButton";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { MoreMenu } from "@/features/moderation/components/MoreMenu";
import { useHiddenBy } from "@/features/moderation/hidden";
import { timeAgo } from "@/lib/date";
import { setPostLike } from "../api";
import { communityErrorMessage } from "../errors";
import type { CommunityPost } from "../types";
import { AttachmentList, MusicRow, WishlistAllButton } from "./parts";

const SHOWN = 3;

/** 글 목록의 글 하나 (디자인: w-17-community-recommend, w-18-community-request, w-19-community-talk) */
export function PostItem({ post }: { post: CommunityPost }) {
  const href = `/community/posts/${post.postId}`;
  const hidden = post.attachments.length - SHOWN;
  const isRequest = post.type === "REQUEST";
  const hiddenBy = useHiddenBy();
  if (hiddenBy("POST", post.postId, post.user.userId)) return null;

  return (
    <li className="flex flex-col gap-2 py-6">
      <div className="flex min-w-0 items-center gap-2">
        <Link href={`/users/${post.user.userId}`} prefetch={false} className="group -my-2 flex h-12 min-w-0 items-center gap-2">
          <UserAvatar user={post.user} className="size-8 text-[13px]" />
          <span className="truncate text-[15px] font-semibold group-hover:underline">{post.user.nickname}</span>
        </Link>
        <span className="shrink-0 text-[13px] text-ink-sub">
          {post.genre && `${post.genre.name}, `}
          <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
        </span>
        <div className="ml-auto">
          <MoreMenu target={{ type: "POST", id: post.postId, user: post.user, preview: post.title }} />
        </div>
      </div>

      <Link href={href} prefetch={false} className="group flex flex-col gap-2">
        <h2 className="text-[22px] leading-snug font-bold tracking-tight break-words group-hover:underline">{post.title}</h2>
        {post.bodyPreview && <p className="line-clamp-3 text-[15px] leading-relaxed break-words text-ink-sub">{post.bodyPreview}</p>}
      </Link>

      {post.attachments.length > 0 && (
        <div className="glass card-20 [--card-p:16px] px-4 py-2">
          <AttachmentList attachments={post.attachments.slice(0, SHOWN)} />
          {hidden > 0 && (
            <Link href={href} prefetch={false} className="flex h-12 items-center text-[13px] font-semibold text-ink-sub hover:text-ink">
              {hidden}개 더 보기
            </Link>
          )}
        </div>
      )}

      {isRequest && <BestAnswer post={post} />}

      <div className="flex flex-wrap items-center gap-x-6">
        <LikeButton
          liked={post.likedByMe}
          count={post.likeCount}
          onToggle={(liked) => setPostLike(post.postId, liked)}
          errorMessage={communityErrorMessage}
        />
        <Link
          href={`${href}#comments`}
          prefetch={false}
          aria-label={`${isRequest ? "답변" : "댓글"} ${post.commentCount}개`}
          className="inline-flex h-12 min-w-12 items-center gap-2 text-[13px] text-ink-sub hover:text-ink"
        >
          <ChatIcon className="size-4" />
          {isRequest && "답변 "}
          {post.commentCount.toLocaleString("ko-KR")}
        </Link>
        <WishlistAllButton postId={post.postId} attachments={post.attachments} label="들어볼래요" />
      </div>
    </li>
  );
}

function BestAnswer({ post }: { post: CommunityPost }) {
  const hiddenBy = useHiddenBy();
  const best = post.bestComment;
  if (best && hiddenBy("COMMENT", best.commentId, best.user?.userId)) return null;
  if (!best) {
    return post.commentCount === 0 ? <p className="text-[13px] font-semibold text-accent-strong">답변 기다리는 중</p> : null;
  }
  return (
    <div className="glass flex flex-col gap-2 card-20 card-p-4">
      <p className="text-[13px] font-semibold text-accent-strong">가장 공감받은 답변</p>
      {best.body && <p className="line-clamp-2 text-[15px] break-words">{best.body}</p>}
      {best.tracks.length > 0 && (
        <ul className="flex flex-col gap-0.5">
          {best.tracks.map((track) => (
            <MusicRow key={track.appleId} item={{ kind: "TRACK", track }} />
          ))}
        </ul>
      )}
    </div>
  );
}

export function PostsSkeleton() {
  return (
    <SkeletonGroup label="글을 불러오는 중" className="flex flex-col gap-0.5 divide-y divide-line">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex flex-col gap-2 py-6">
          <div className="flex items-center gap-2">
            <SkeletonBox className="size-8 rounded-full" />
            <SkeletonBox className="h-4 w-24 rounded" />
          </div>
          <SkeletonBox className="h-6 w-3/4 rounded" />
          <SkeletonBox className="h-4 w-full rounded" />
          <SkeletonBox className="h-32 w-full rounded-[20px]" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
