import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import type { RatingTarget } from "@/features/reviews/api";
import { ReviewRow } from "@/features/reviews/components/ReviewRow";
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

type ReviewPreviewProps = { target: RatingTarget; appleId: string; reviews: ReviewItem[]; total: number };

/** 인기 리뷰 미리보기 */
export function ReviewPreview({ target, appleId, reviews, total }: ReviewPreviewProps) {
  return (
    <section>
      <SectionTitle more={total > reviews.length ? `/${target}/${appleId}/reviews` : undefined}>
        {target === "albums" && "앨범 "}리뷰 {total.toLocaleString("ko-KR")}
      </SectionTitle>
      {reviews.length === 0 ? (
        <p className="mt-2 text-sm text-muted">아직 리뷰가 없어요. 첫 리뷰를 남겨 보세요.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {reviews.map((review) => (
            <ReviewRow key={review.ratingId} target={target} review={review} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** 비슷한 곡 */
export function SimilarTracks({ items }: { items: SimilarTrack[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <SectionTitle>비슷한 곡</SectionTitle>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
        {items.map(({ track }) => (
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
