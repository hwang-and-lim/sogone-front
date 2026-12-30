import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { HeartIcon, StarIcon } from "@/components/ui/icons";
import type { ReviewItem, SimilarTrack } from "../types";
import { scoreLabel } from "../rating";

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

/** 인기 리뷰 미리보기 */
export function ReviewPreview({ appleId, reviews, total }: { appleId: string; reviews: ReviewItem[]; total: number }) {
  return (
    <section className="glass-card rounded-[20px] p-6">
      <SectionTitle more={total > reviews.length ? `/tracks/${appleId}/reviews` : undefined}>
        리뷰 {total.toLocaleString("ko-KR")}
      </SectionTitle>
      {reviews.length === 0 ? (
        <p className="mt-2 text-sm text-muted">아직 리뷰가 없어요. 첫 리뷰를 남겨 보세요.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {reviews.map((review) => (
            <li key={review.ratingId} className="py-4 last:pb-0">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="glass grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold"
                >
                  {review.user.nickname.slice(0, 1)}
                </span>
                <Link href={`/users/${review.user.userId}`} prefetch={false} className="text-[15px] font-semibold hover:underline">
                  {review.user.nickname}
                </Link>
                <span className="ml-auto inline-flex items-center gap-2 text-sm font-semibold">
                  <StarIcon className="size-3 text-accent" />
                  <span className="sr-only">별점</span>
                  {scoreLabel(review.score)}
                </span>
              </div>
              <p className="mt-2 text-base leading-relaxed">{review.review}</p>
              <p className="mt-2 inline-flex items-center gap-2 text-[13px] text-muted">
                <HeartIcon className="size-3.5" />
                <span className="sr-only">좋아요</span>
                {review.likeCount}
              </p>
            </li>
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
    <section className="glass-card rounded-[20px] p-6">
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
