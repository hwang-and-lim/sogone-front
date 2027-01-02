import { Button } from "@/components/ui/Button";
import { BookmarkIcon, CollectionIcon, PencilIcon, StarIcon } from "@/components/ui/icons";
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
    <section aria-label="평가" className="glass-card rounded-card p-4">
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

      <Button onClick={onWriteReview} disabled={busy} className="mt-6 w-full">
        <PencilIcon className="size-[18px]" />
        {hasReview ? "리뷰 고치기" : "리뷰 남기기"}
      </Button>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button
          variant={inWishlist ? "on" : "paper"}
          onClick={onToggleWishlist}
          aria-pressed={inWishlist}
          className="px-2! whitespace-nowrap"
        >
          <BookmarkIcon filled={inWishlist} className="size-[18px]" />
          {inWishlist ? "담았어요" : "들어볼래요"}
        </Button>
        <Button variant="paper" onClick={onAddToCollection} className="px-2! whitespace-nowrap">
          <CollectionIcon className="size-[18px]" />
          컬렉션에 담기
        </Button>
      </div>
    </section>
  );
}
