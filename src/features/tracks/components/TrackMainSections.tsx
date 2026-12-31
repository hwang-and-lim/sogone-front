import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { CoverSkeletons } from "@/components/ui/Skeleton";
import type { RatingTarget } from "@/features/reviews/api";
import { ReviewRow } from "@/features/reviews/components/ReviewRow";
import { ReviewRowsSkeleton } from "@/features/reviews/components/ReviewRowsSkeleton";
import type { AsyncState } from "@/hooks/useAsync";
import type { ReviewItem, SimilarTrack } from "../types";

function SectionTitle({ children, more }: { children: React.ReactNode; more?: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-bold sm:text-[22px]">{children}</h2>
      {more && (
        <Link href={more} prefetch={false} className="-my-2 flex h-12 min-w-12 items-center justify-end text-[13px] text-muted hover:text-ink">
          더보기
        </Link>
      )}
    </div>
  );
}

type ReviewPreviewProps = { target: RatingTarget; appleId: string; reviews: AsyncState<ReviewItem[]>; total: number };

/** 인기 리뷰 미리보기 */
export function ReviewPreview({ target, appleId, reviews, total }: ReviewPreviewProps) {
  // 리뷰 수가 0이면 불러오기를 기다리지 않고 바로 알려 줘요
  const isEmpty = reviews.data ? reviews.data.length === 0 : reviews.status === "loading" && total === 0;

  return (
    <section>
      <SectionTitle more={reviews.data && total > reviews.data.length ? `/${target}/${appleId}/reviews` : undefined}>
        {target === "albums" && "앨범 "}리뷰 {total.toLocaleString("ko-KR")}
      </SectionTitle>
      {reviews.status === "loading" && total > 0 && <ReviewRowsSkeleton />}
      {reviews.status === "error" && (
        <p className="mt-2 text-sm text-muted">리뷰를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
      )}
      {isEmpty && (
        <p className="mt-2 text-sm text-muted">아직 리뷰가 없어요. 첫 리뷰를 남겨 보세요.</p>
      )}
      {reviews.data && reviews.data.length > 0 && (
        <ul className="mt-2 divide-y divide-line">
          {reviews.data.map((review) => (
            <ReviewRow key={review.ratingId} target={target} review={review} />
          ))}
        </ul>
      )}
    </section>
  );
}

const SIMILAR_GRID = "mt-2 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4";

/** 비슷한 곡. items가 null이면 불러오는 중이에요 */
export function SimilarTracks({ items }: { items: SimilarTrack[] | null }) {
  if (items?.length === 0) return null;
  return (
    <section>
      <SectionTitle>비슷한 곡</SectionTitle>
      {!items && <CoverSkeletons label="비슷한 곡을 불러오는 중" count={4} className={SIMILAR_GRID} />}
      <ul className={items ? SIMILAR_GRID : "hidden"}>
        {items?.map(({ track }) => (
          <li key={track.appleId}>
            <Link href={`/tracks/${track.appleId}`} prefetch={false} className="group block">
              <Artwork
                seed={track.appleId}
                artworkUrl={track.artworkUrl}
                alt=""
                size={300}
                sizes="(min-width: 640px) 150px, 45vw"
                vinyl
              />
              <p className="mt-2 truncate text-[15px] font-medium group-hover:underline">{track.title}</p>
              <p className="truncate text-[13px] text-ink-sub">{track.artistName}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
