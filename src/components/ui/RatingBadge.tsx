import type { RatingSummary } from "@/lib/api/types";
import { StarIcon } from "./icons";

/** 평균 별점(0.5~5.0). 평가가 없으면 아무것도 안 보여요 */
export function RatingBadge({ rating, className = "" }: { rating: RatingSummary | null; className?: string }) {
  if (rating?.average == null) return null;

  return (
    <span className={`inline-flex items-center gap-1 font-semibold ${className}`}>
      <StarIcon className="size-[0.9em] text-accent" />
      <span className="sr-only">평균 별점</span>
      {rating.average.toFixed(1)}
    </span>
  );
}
