import { Button } from "@/components/ui/Button";
import { BookmarkIcon, PencilIcon, PlusIcon, StarIcon } from "@/components/ui/icons";
import { MyScoreInput } from "@/features/reviews/components/MyScoreInput";
import type { RatingDetail } from "../types";

type RatingPanelProps = {
  rating: RatingDetail;
  myScore: number | null;
  hasReview: boolean;
  inWishlist: boolean;
  busy: boolean;
  error: string | null;
  onRate: (score: number) => void;
  onDeleteRating: () => void;
  onToggleWishlist: () => void;
  onWriteReview: () => void;
  onAddToCollection: () => void;
};

/** 평균 별점, 내 별점, 리뷰·들어볼래요 버튼 (디자인: 사이드바 첫 카드) */
export function RatingPanel(props: RatingPanelProps) {
  const { rating, myScore, hasReview, inWishlist, busy, error, onRate, onDeleteRating, onToggleWishlist, onWriteReview, onAddToCollection } = props;

  return (
    <section aria-label="평가" className="glass-card card-20 card-p-4">
      <div>
        <p className="text-[13px] text-ink-sub">평균 별점</p>
        <p className="mt-2 flex items-center gap-2 text-[22px] font-extrabold">
          <StarIcon className="size-[22px] text-accent" />
          {rating.average == null ? "-" : rating.average.toFixed(1)}
        </p>
        <p className="text-[13px] text-ink-sub">{rating.count.toLocaleString("ko-KR")}명 평가</p>
      </div>

      <div className="mt-2">
        <MyScoreInput target="tracks" myScore={myScore} busy={busy} error={error} onRate={onRate} onDelete={onDeleteRating} />
      </div>

      <Button onClick={onWriteReview} disabled={busy} className="mt-6 w-full font-semibold">
        <PencilIcon className="size-[18px]" />
        {hasReview ? "리뷰 고치기" : "리뷰 남기기"}
      </Button>
      <Button
        variant="glass"
        onClick={onToggleWishlist}
        aria-pressed={inWishlist}
        className="mt-2 w-full text-[15px] font-semibold ring-1 ring-line ring-inset"
      >
        <BookmarkIcon filled={inWishlist} className={`size-[18px] ${inWishlist ? "text-accent" : ""}`} />
        {inWishlist ? "들어볼래요에 담았어요" : "들어볼래요"}
      </Button>
      <Button variant="glass" onClick={onAddToCollection} className="mt-2 w-full font-semibold ring-1 ring-line ring-inset">
        <PlusIcon className="size-[18px]" />
        컬렉션에 담기
      </Button>
    </section>
  );
}
