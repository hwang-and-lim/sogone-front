"use client";

import Link from "next/link";
import { StarIcon } from "@/components/ui/icons";
import { LikeButton } from "@/components/ui/LikeButton";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { MoreMenu } from "@/features/moderation/components/MoreMenu";
import { useHiddenBy } from "@/features/moderation/hidden";
import { scoreLabel } from "@/features/tracks/rating";
import type { ReviewItem } from "@/features/tracks/types";
import { setReviewLike, type RatingTarget } from "../api";
import { likeErrorMessage } from "../errors";

type ReviewRowProps = { target: RatingTarget; review: ReviewItem; showDate?: boolean };

/** 리뷰 한 개 (상세 화면 미리보기와 전체 목록에서 같이 써요) */
export function ReviewRow({ target, review, showDate = false }: ReviewRowProps) {
  const type = target === "tracks" ? "TRACK_REVIEW" : "ALBUM_REVIEW";
  const hiddenBy = useHiddenBy();
  if (hiddenBy(type, review.ratingId, review.user.userId)) return null;
  return (
    <li className="py-4 last:pb-0">
      <div className="flex items-center gap-2">
        <Link
          href={`/users/${review.user.userId}`}
          prefetch={false}
          className="group -my-2 flex h-12 min-w-0 items-center gap-2"
        >
          <UserAvatar user={review.user} className="size-8 text-[13px]" />
          <span className="truncate text-[15px] font-semibold group-hover:underline">{review.user.nickname}</span>
        </Link>
        {showDate && (
          <time dateTime={review.updatedAt} className="shrink-0 text-[13px] text-ink-sub">
            {new Date(review.updatedAt).toLocaleDateString("ko-KR")}
          </time>
        )}
        <span className="ml-auto inline-flex shrink-0 items-center gap-2 text-[15px] font-semibold">
          <StarIcon className="size-3 text-accent" />
          <span className="sr-only">별점</span>
          {scoreLabel(review.score)}
        </span>
        <MoreMenu target={{ type, id: review.ratingId, user: review.user, preview: review.review }} />
      </div>
      {review.review && (
        <p className="mt-2 text-[15px] leading-relaxed break-words whitespace-pre-line">{review.review}</p>
      )}
      {review.tags.length > 0 && (
        <ul aria-label="태그" className="mt-2 flex flex-wrap gap-2">
          {review.tags.map((tag) => (
            <li key={tag.id} className="glass rounded-full px-4 py-2 text-[13px] font-semibold break-all">
              #{tag.name}
            </li>
          ))}
        </ul>
      )}
      <LikeButton
        liked={review.likedByMe}
        count={review.likeCount}
        onToggle={(liked) => setReviewLike(target, review.ratingId, liked)}
        errorMessage={likeErrorMessage}
      />
    </li>
  );
}
