"use client";

import Link from "next/link";
import { useState } from "react";
import { HeartIcon, StarIcon } from "@/components/ui/icons";
import { scoreLabel } from "@/features/tracks/rating";
import type { ReviewItem } from "@/features/tracks/types";
import { setReviewLike, type RatingTarget } from "../api";
import { likeErrorMessage } from "../errors";

type ReviewRowProps = { target: RatingTarget; review: ReviewItem; showDate?: boolean };

/** 리뷰 한 개 (상세 화면 미리보기와 전체 목록에서 같이 써요) */
export function ReviewRow({ target, review, showDate = false }: ReviewRowProps) {
  return (
    <li className="py-4 last:pb-0">
      <div className="flex items-center gap-2">
        <span aria-hidden className="glass grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold">
          {review.user.nickname.slice(0, 1)}
        </span>
        <Link
          href={`/users/${review.user.userId}`}
          prefetch={false}
          className="truncate text-[15px] font-semibold hover:underline"
        >
          {review.user.nickname}
        </Link>
        {showDate && (
          <time dateTime={review.updatedAt} className="shrink-0 text-[13px] text-muted">
            {new Date(review.updatedAt).toLocaleDateString("ko-KR")}
          </time>
        )}
        <span className="ml-auto inline-flex shrink-0 items-center gap-2 text-sm font-semibold">
          <StarIcon className="size-3 text-accent" />
          <span className="sr-only">별점</span>
          {scoreLabel(review.score)}
        </span>
      </div>
      {review.review && (
        <p className="mt-2 text-base leading-relaxed break-words whitespace-pre-line">{review.review}</p>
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
      {/* 서버에서 새 값이 오면 눌러 둔 상태 대신 그 값을 보여 줘요 */}
      <LikeButton key={`${review.likedByMe}:${review.likeCount}`} target={target} review={review} />
    </li>
  );
}

function LikeButton({ target, review }: { target: RatingTarget; review: ReviewItem }) {
  const [like, setLike] = useState({ liked: review.likedByMe, count: review.likeCount });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 화면을 먼저 바꾸고, 실패하면 되돌려요
  const toggle = async () => {
    const before = like;
    const liked = !before.liked;
    setBusy(true);
    setError(null);
    setLike({ liked, count: Math.max(0, before.count + (liked ? 1 : -1)) });
    try {
      const result = await setReviewLike(target, review.ratingId, liked);
      setLike({ liked: result.liked, count: result.likeCount });
    } catch (cause) {
      setLike(before);
      setError(likeErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={like.liked}
        aria-label={`좋아요 ${like.count}개`}
        className={`inline-flex h-12 min-w-12 items-center gap-2 text-[13px] ${
          like.liked ? "font-semibold text-accent-strong" : "text-muted hover:text-ink"
        }`}
      >
        <HeartIcon filled={like.liked} className="size-4" />
        {like.count.toLocaleString("ko-KR")}
      </button>
      {error && (
        <p role="alert" className="text-[13px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
    </div>
  );
}
