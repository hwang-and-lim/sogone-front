"use client";

import { useState } from "react";
import { hasReview, withMyRating } from "@/features/tracks/rating";
import type { MyRating, RatingDetail } from "@/features/tracks/types";
import { deleteRating, rate, type RatingTarget } from "./api";

type Options = {
  target: RatingTarget;
  appleId: string;
  initialRating: RatingDetail;
  initialMyRating: MyRating | null;
  /** 리뷰가 바뀌어 목록을 다시 불러와야 할 때 */
  onReviewsChanged: () => void;
};

/** 곡·앨범 상세의 내 별점과 리뷰. 화면을 먼저 바꾸고, 저장에 실패하면 되돌려요 */
export function useMyRating({ target, appleId, initialRating, initialMyRating, onReviewsChanged }: Options) {
  const [rating, setRating] = useState(initialRating);
  const [myRating, setMyRating] = useState(initialMyRating);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** null이면 별점을 지워요 (리뷰도 함께 지워져요) */
  const changeScore = async (next: number | null) => {
    const before = myRating;
    const beforeRating = rating;
    setBusy(true);
    setError(null);
    setMyRating(next === null ? null : { id: 0, review: null, isPublic: true, tags: [], ...before, score: next });
    setRating(withMyRating(rating, before, next, next !== null && hasReview(before)));
    try {
      if (next === null) {
        await deleteRating(target, appleId);
        if (hasReview(before)) onReviewsChanged();
      } else {
        const { ratingId } = await rate(target, appleId, next);
        setMyRating((prev) => prev && { ...prev, id: ratingId });
      }
    } catch {
      setMyRating(before);
      setRating(beforeRating);
      setError(next === null ? "별점을 지우지 못했어요." : "별점을 저장하지 못했어요. 다시 눌러 주세요.");
    } finally {
      setBusy(false);
    }
  };

  /** 리뷰 모달에서 저장한 내용을 화면에 반영해요 */
  const applyReview = (saved: MyRating) => {
    setRating(withMyRating(rating, myRating, saved.score, hasReview(saved)));
    setMyRating(saved);
    onReviewsChanged();
  };

  return { rating, myRating, busy, error, changeScore, applyReview };
}
