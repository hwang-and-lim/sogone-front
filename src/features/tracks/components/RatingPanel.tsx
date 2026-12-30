"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { BookmarkIcon, PencilIcon, StarIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { StarRatingInput } from "@/components/ui/StarRatingInput";
import type { RatingDetail } from "../types";
import { scoreLabel } from "../rating";

type RatingPanelProps = {
  appleId: string;
  rating: RatingDetail;
  myScore: number | null;
  hasReview: boolean;
  inWishlist: boolean;
  busy: boolean;
  error: string | null;
  onRate: (score: number) => void;
  onDeleteRating: () => void;
  onToggleWishlist: () => void;
};

/** 평균 별점, 내 별점, 리뷰·들어볼래요 버튼 (디자인: 사이드바 첫 카드) */
export function RatingPanel(props: RatingPanelProps) {
  const { appleId, rating, myScore, hasReview, inWishlist, busy, error, onRate, onDeleteRating, onToggleWishlist } = props;
  const [confirming, setConfirming] = useState(false);

  return (
    <section aria-label="평가" className="glass-card rounded-[20px] p-6">
      <div>
        <p className="text-[13px] text-muted">평균 별점</p>
        <p className="mt-2 flex items-center gap-2 text-[28px] font-extrabold">
          <StarIcon className="size-[22px] text-accent" />
          {rating.average == null ? "-" : rating.average.toFixed(1)}
        </p>
        <p className="text-[13px] text-muted">{rating.count.toLocaleString("ko-KR")}명 평가</p>
      </div>

      <div className="mt-2 flex h-12 items-center gap-2">
        <p className="text-base font-bold">{myScore ? "내 별점" : "이 곡 어땠나요?"}</p>
        {myScore && (
          <p className="text-sm font-semibold text-accent-strong" aria-live="polite">
            {scoreLabel(myScore)}점
          </p>
        )}
        {myScore && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={busy}
            className="ml-auto flex h-12 min-w-12 items-center justify-end text-[13px] text-muted underline-offset-2 hover:text-ink hover:underline"
          >
            지우기
          </button>
        )}
      </div>
      <StarRatingInput value={myScore} onChange={onRate} disabled={busy} />
      {error && (
        <p role="alert" className="mt-2 text-[13px] font-semibold text-accent-strong">
          {error}
        </p>
      )}

      <Link
        href={`/tracks/${appleId}/review`}
        prefetch={false}
        className="mt-6 flex h-[52px] items-center justify-center gap-2 rounded-full bg-accent text-[15px] font-semibold text-white shadow-[0_6px_18px_rgb(222_66_33/0.25),inset_0_1px_0_rgb(255_255_255/0.35)] hover:brightness-105"
      >
        <PencilIcon className="size-[18px]" />
        {hasReview ? "리뷰 고치기" : "리뷰 남기기"}
      </Link>
      <Button
        variant="glass"
        onClick={onToggleWishlist}
        aria-pressed={inWishlist}
        className="mt-2 w-full text-[15px] font-semibold ring-1 ring-line ring-inset"
      >
        <BookmarkIcon filled={inWishlist} className={`size-[18px] ${inWishlist ? "text-accent" : ""}`} />
        {inWishlist ? "들어볼래요에 담았어요" : "들어볼래요"}
      </Button>

      <Modal open={confirming} title="별점을 지울까요?" onClose={() => setConfirming(false)}>
        <p className="text-[15px] text-ink-sub">이 곡에 남긴 리뷰와 태그도 함께 지워져요.</p>
        <div className="flex justify-end gap-2">
          <Button variant="glass" onClick={() => setConfirming(false)}>
            취소
          </Button>
          <Button
            onClick={() => {
              setConfirming(false);
              onDeleteRating();
            }}
           
          >
            지우기
          </Button>
        </div>
      </Modal>
    </section>
  );
}
