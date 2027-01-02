"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { PencilIcon } from "@/components/ui/icons";
import { hasReview } from "@/features/tracks/rating";
import type { ReviewItem } from "@/features/tracks/types";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import type { Page } from "@/lib/api/types";
import { getReviews, type RatingTarget, type ReviewSort } from "../api";
import { getReviewSubject } from "../subject";
import { ReviewModal } from "./ReviewModal";
import { ReviewRow } from "./ReviewRow";
import { ReviewRowsSkeleton } from "./ReviewRowsSkeleton";

const SORTS: { value: ReviewSort; label: string }[] = [
  { value: "POPULAR", label: "인기순" },
  { value: "LATEST", label: "최신순" },
];

/** 곡·앨범의 리뷰 전체 목록 */
export function ReviewListView({ target, appleId }: { target: RatingTarget; appleId: string }) {
  const [sort, setSort] = useState<ReviewSort>("POPULAR");
  const detail = useAsync(useCallback(() => getReviewSubject(target, appleId), [target, appleId]));
  const subject = detail.data?.subject;
  const myRating = detail.data?.myRating ?? null;
  const [writing, setWriting] = useState(false);
  // 리뷰를 저장하면 목록을 처음부터 다시 불러와요
  const [version, setVersion] = useState(0);

  return (
    <section className="glass-card flex flex-col gap-8 card-20 card-p-4">
      <h1 className="-mb-5 text-[22px] font-extrabold">리뷰</h1>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-6">
        {detail.status === "loading" ? (
          <SkeletonGroup label="정보를 불러오는 중" className="flex min-w-0 flex-1 basis-60 items-center gap-4">
            <SkeletonBox className="size-[62px] shrink-0 rounded-[2px]" />
            <div className="flex flex-col gap-2">
              <SkeletonBox className="h-5 w-32 rounded" />
              <SkeletonBox className="h-4 w-20 rounded" />
            </div>
          </SkeletonGroup>
        ) : (
          <Link href={`/${target}/${appleId}`} className="group flex min-w-0 flex-1 basis-60 items-center gap-4">
            <div className="w-[72px] shrink-0">
              <Artwork
                seed={subject?.cover.seed ?? appleId}
                artworkUrl={subject?.cover.artworkUrl ?? null}
                alt=""
                sizes="72px"
                vinyl
              />
            </div>
            <span className="min-w-0">
              <span className="block truncate text-lg font-bold group-hover:underline">{subject?.title ?? (target === "albums" ? "앨범으로 돌아가기" : "곡으로 돌아가기")}</span>
              <span className="block truncate text-[15px] text-ink-sub">{subject?.artistName}</span>
            </span>
          </Link>
        )}
        <Button onClick={() => setWriting(true)} disabled={!subject} className="font-semibold">
          <PencilIcon className="size-[18px]" />
          {hasReview(myRating) ? "리뷰 고치기" : "리뷰 남기기"}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <div role="group" aria-label="정렬" className="flex gap-2">
          {SORTS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={sort === value}
              onClick={() => setSort(value)}
              className={`h-12 min-w-12 rounded-btn px-4 text-[15px] font-semibold transition ${
                sort === value ? "bg-ink text-white" : "glass text-ink hover:bg-white/70"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <ReviewPages key={`${sort}:${version}`} target={target} appleId={appleId} sort={sort} />
      </div>

      {subject && (
        <ReviewModal
          open={writing}
          subject={subject}
          myRating={myRating}
          onClose={() => setWriting(false)}
          onSaved={() => {
            detail.reload();
            setVersion((prev) => prev + 1);
          }}
        />
      )}
    </section>
  );
}

/** 첫 페이지를 불러오고, "더 보기"를 누를 때마다 다음 페이지를 붙여요 */
function ReviewPages({ target, appleId, sort }: { target: RatingTarget; appleId: string; sort: ReviewSort }) {
  const first = useAsync(useCallback(() => getReviews(target, appleId, sort, 0), [target, appleId, sort]));
  const [more, setMore] = useState<Page<ReviewItem>[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  if (first.status === "loading") return <ReviewRowsSkeleton />;
  if (first.status === "error") {
    return <p className="py-4 text-[15px] text-ink-sub">리뷰를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>;
  }

  const pages = [first.data, ...more];
  const last = pages[pages.length - 1];
  // 불러오는 사이 순서가 바뀌면 같은 리뷰가 두 페이지에 올 수 있어서 한 번만 보여 줘요
  const reviews = [...new Map(pages.flatMap((page) => page.content).map((review) => [review.ratingId, review])).values()];

  const loadMore = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const next = await getReviews(target, appleId, sort, last.page + 1);
      setMore((prev) => [...prev, next]);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  if (reviews.length === 0) {
    return <p className="py-4 text-[15px] text-ink-sub">아직 리뷰가 없어요. 첫 리뷰를 남겨 보세요.</p>;
  }

  return (
    <>
      <p className="pt-2 text-[13px] text-ink-sub">전체 {first.data.totalElements.toLocaleString("ko-KR")}개</p>
      <ul className="flex flex-col gap-0.5 divide-y divide-line">
        {reviews.map((review) => (
          <ReviewRow key={review.ratingId} target={target} review={review} showDate />
        ))}
      </ul>
      {failed && (
        <p role="alert" className="text-center text-[15px] font-semibold text-accent-strong">
          다음 리뷰를 불러오지 못했어요. 다시 눌러 주세요.
        </p>
      )}
      {last.hasNext && (
        <Button variant="glass" onClick={loadMore} loading={loading} className="mt-2 self-center">
          {loading ? "불러오는 중" : "더 보기"}
        </Button>
      )}
    </>
  );
}

export function ReviewListSkeleton() {
  return (
    <div className="glass-card card-20 card-p-4">
      <ReviewRowsSkeleton />
    </div>
  );
}
