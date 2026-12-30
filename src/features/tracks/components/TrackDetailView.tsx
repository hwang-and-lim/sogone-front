"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { ApiError } from "@/lib/api/client";
import { deleteRating, getSimilarTracks, getTopReviews, getTrack, getTrackPosts, isInWishlist, rateTrack, setWishlist } from "../api";
import { applyMyScore, myRatingKey } from "../rating";
import type { TrackDetail } from "../types";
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
  // 다른 곡으로 옮겨 가거나 리뷰를 쓰고 돌아오면 평가 상태를 새로 시작해요
  return <TrackContent key={myRatingKey(appleId, detail.data.myRating)} initial={detail.data} />;
}

function TrackContent({ initial }: { initial: TrackDetail }) {
  const { appleId } = initial;
  const [rating, setRating] = useState(initial.rating);
  const [myScore, setMyScore] = useState<number | null>(initial.myRating?.score ?? null);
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
    const before = myScore;
    const beforeRating = rating;
    setBusy(true);
    setError(null);
    setMyScore(next);
    setRating(applyMyScore(rating, before, next));
    try {
      if (next === null) await deleteRating(appleId);
      else await rateTrack(appleId, next);
    } catch {
      setMyScore(before);
      setRating(beforeRating);
      setError(next === null ? "별점을 지우지 못했어요." : "별점을 저장하지 못했어요. 다시 눌러 주세요.");
    } finally {
      setBusy(false);
    }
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
      <div className="glass-card flex flex-col gap-6 rounded-[20px] p-6 md:col-start-1">
        <TrackHero track={initial} />
        {!initial.available && (
          <p className="text-[13px] text-muted">Apple Music에서 내려간 곡이에요. 남긴 평가는 그대로 볼 수 있어요.</p>
        )}
        <PreviewCard appleId={appleId} previewUrl={initial.available ? initial.previewUrl : null} />
      </div>

      <aside className="flex flex-col gap-6 md:col-start-2 md:row-span-3 md:row-start-1">
        <RatingPanel
          appleId={appleId}
          rating={rating}
          myScore={myScore}
          hasReview={myScore !== null && Boolean(initial.myRating?.review)}
          inWishlist={inWishlist}
          busy={busy}
          error={error}
          onRate={(score) => changeScore(score)}
          onDeleteRating={() => changeScore(null)}
          onToggleWishlist={toggleWishlist}
        />
        <RatingDistribution rating={rating} />
        <TopTags tags={initial.topTags} />
        <ListenLinks appleId={appleId} links={initial.available ? initial.links : null} />
        {posts.status === "success" && <RelatedPosts posts={posts.data} />}
      </aside>

      <div className="md:col-start-1">
        <ReviewPreview
          appleId={appleId}
          reviews={reviews.status === "success" ? reviews.data : []}
          total={rating.reviewCount}
        />
      </div>

      <div className="md:col-start-1">{similar.status === "success" && <SimilarTracks items={similar.data} />}</div>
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
