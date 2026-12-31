"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ReviewModal } from "@/features/reviews/components/ReviewModal";
import { useAsync } from "@/hooks/useAsync";
import { ApiError } from "@/lib/api/client";
import { deleteRating, getSimilarTracks, getTopReviews, getTrack, getTrackPosts, isInWishlist, rateTrack, setWishlist } from "../api";
import { myRatingKey, withMyRating } from "../rating";
import type { MyRating, TrackDetail } from "../types";
import { PreviewCard } from "./PreviewCard";
import { RatingPanel } from "./RatingPanel";
import { ReviewPreview, SimilarTracks } from "./TrackMainSections";
import { ListenLinks, RatingDistribution, RelatedPosts, TopTags } from "./TrackSidebarSections";
import { TrackHero } from "./TrackHero";
import { TrackDetailSkeleton } from "./TrackDetailSkeleton";

/** 곡 상세 (디자인: w-10-track) */
export function TrackDetailView({ appleId }: { appleId: string }) {
  const load = useCallback(() => getTrack(appleId), [appleId]);
  const detail = useAsync(load);

  if (detail.status === "loading") return <TrackDetailSkeleton />;
  if (detail.status === "error") return <TrackError error={detail.error} />;
  // 다른 곡으로 옮겨 가거나, 다른 화면에서 평가를 바꾸고 돌아오면 평가 상태를 새로 시작해요
  return <TrackContent key={myRatingKey(appleId, detail.data.myRating)} initial={detail.data} />;
}

function TrackContent({ initial }: { initial: TrackDetail }) {
  const { appleId } = initial;
  const [rating, setRating] = useState(initial.rating);
  const [myRating, setMyRating] = useState<MyRating | null>(initial.myRating);
  const [writing, setWriting] = useState(false);
  const [inWishlist, setInWishlist] = useState(initial.inWishlist);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reviews = useAsync(useCallback(() => getTopReviews(appleId), [appleId]));
  const similar = useAsync(useCallback(() => getSimilarTracks(appleId), [appleId]));
  const posts = useAsync(useCallback(() => getTrackPosts(appleId), [appleId]));

  // 목록을 찾는 동안 사용자가 먼저 누르면, 늦게 온 결과로 덮어쓰지 않아요
  const wishlistTouched = useRef(false);
  useEffect(() => {
    let ignore = false;
    isInWishlist(appleId)
      .then((saved) => {
        if (saved && !ignore && !wishlistTouched.current) setInWishlist(true);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [appleId]);

  // 화면을 먼저 바꾸고, 실패하면 되돌려요
  const changeScore = async (next: number | null) => {
    const before = myRating;
    const beforeRating = rating;
    setBusy(true);
    setError(null);
    // 별점을 지우면 리뷰도 함께 지워져요
    setMyRating(next === null ? null : { id: 0, review: null, isPublic: true, ...before, score: next });
    setRating(withMyRating(rating, before, next, next !== null && Boolean(before?.review)));
    try {
      if (next === null) {
        await deleteRating(appleId);
        if (before?.review) reviews.reload();
      } else {
        const { ratingId } = await rateTrack(appleId, next);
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

  const applyReview = (saved: MyRating) => {
    setRating(withMyRating(rating, myRating, saved.score, Boolean(saved.review)));
    setMyRating(saved);
    reviews.reload();
  };

  const toggleWishlist = async () => {
    wishlistTouched.current = true;
    const next = !inWishlist;
    setInWishlist(next);
    try {
      await setWishlist(appleId, next);
    } catch {
      setInWishlist(!next);
    }
  };

  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] md:grid-rows-[auto_auto_1fr]">
      <div className="flex flex-col gap-4 md:col-start-1 md:pt-6 md:pr-6">
        <TrackHero track={initial} />
        {!initial.available && (
          <p className="text-[13px] text-muted">Apple Music에서 내려간 곡이에요. 남긴 평가는 그대로 볼 수 있어요.</p>
        )}
        <PreviewCard appleId={appleId} previewUrl={initial.available ? initial.previewUrl : null} />
      </div>

      <aside className="flex flex-col gap-6 md:col-start-2 md:row-span-3 md:row-start-1">
        <RatingPanel
          rating={rating}
          myScore={myRating?.score ?? null}
          hasReview={Boolean(myRating?.review)}
          inWishlist={inWishlist}
          busy={busy}
          error={error}
          onRate={(score) => changeScore(score)}
          onDeleteRating={() => changeScore(null)}
          onToggleWishlist={toggleWishlist}
          onWriteReview={() => setWriting(true)}
        />
        <RatingDistribution rating={rating} />
        <TopTags tags={initial.topTags} />
        <ListenLinks appleId={appleId} links={initial.available ? initial.links : null} />
        {posts.status === "success" && <RelatedPosts posts={posts.data} />}
      </aside>

      <div className="pt-6 md:col-start-1 md:pr-6">
        <ReviewPreview
          appleId={appleId}
          reviews={reviews.status === "success" ? reviews.data : []}
          total={rating.reviewCount}
        />
      </div>

      {similar.status === "success" && similar.data.length > 0 && (
        <div className="pt-6 md:col-start-1 md:pr-6">
          <SimilarTracks items={similar.data} />
        </div>
      )}

      <ReviewModal
        open={writing}
        track={initial}
        myRating={myRating}
        onClose={() => setWriting(false)}
        onSaved={applyReview}
      />
    </div>
  );
}

function TrackError({ error }: { error: unknown }) {
  const notFound = error instanceof ApiError && error.code === "TRACK_NOT_FOUND";
  return (
    <section className="flex min-h-80 flex-col items-center justify-center text-center">
      <p className="text-xl font-bold">{notFound ? "곡을 찾을 수 없어요" : "곡 정보를 불러오지 못했어요"}</p>
      <p className="mt-2 text-ink-sub">
        {notFound ? "주소가 맞는지 확인해 주세요." : "잠시 후 다시 시도해 주세요."}
      </p>
      <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-full bg-accent px-6 font-bold text-white">
        홈으로
      </Link>
    </section>
  );
}
