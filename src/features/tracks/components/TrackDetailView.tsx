"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DetailError } from "@/components/ui/DetailError";
import { AddToCollectionModal } from "@/features/collections/components/AddToCollectionModal";
import { getTopReviews } from "@/features/reviews/api";
import { ReviewModal } from "@/features/reviews/components/ReviewModal";
import { trackSubject } from "@/features/reviews/subject";
import { useMyRating } from "@/features/reviews/useMyRating";
import { useAsync } from "@/hooks/useAsync";
import { getSimilarTracks, getTrack, getTrackPosts, isInWishlist, setWishlist } from "../api";
import { hasReview, myRatingKey } from "../rating";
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
  if (detail.status === "error") {
    return (
      <DetailError
        error={detail.error}
        notFoundCode="TRACK_NOT_FOUND"
        notFoundTitle="곡을 찾을 수 없어요"
        failedTitle="곡 정보를 불러오지 못했어요"
      />
    );
  }
  // 다른 곡으로 옮겨 가거나, 다른 화면에서 평가를 바꾸고 돌아오면 평가 상태를 새로 시작해요
  return <TrackContent key={myRatingKey(appleId, detail.data.myRating)} initial={detail.data} />;
}

function TrackContent({ initial }: { initial: TrackDetail }) {
  const { appleId } = initial;
  const [writing, setWriting] = useState(false);
  const [collecting, setCollecting] = useState(false);
  const [inWishlist, setInWishlist] = useState(initial.inWishlist);

  const reviews = useAsync(useCallback(() => getTopReviews("tracks", appleId), [appleId]));
  const { rating, myRating, busy, error, changeScore, applyReview } = useMyRating({
    target: "tracks",
    appleId,
    initialRating: initial.rating,
    initialMyRating: initial.myRating,
    onReviewsChanged: reviews.reload,
  });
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
          hasReview={hasReview(myRating)}
          inWishlist={inWishlist}
          busy={busy}
          error={error}
          onRate={(score) => changeScore(score)}
          onDeleteRating={() => changeScore(null)}
          onToggleWishlist={toggleWishlist}
          onWriteReview={() => setWriting(true)}
          onAddToCollection={() => setCollecting(true)}
        />
        <RatingDistribution rating={rating} />
        <TopTags tags={initial.topTags} />
        <ListenLinks trackId={appleId} links={initial.available ? initial.links : null} />
        {posts.status !== "error" && <RelatedPosts posts={posts.data} />}
      </aside>

      <div className="pt-6 md:col-start-1 md:pr-6">
        <ReviewPreview
          target="tracks"
          appleId={appleId}
          reviews={reviews}
          total={rating.reviewCount}
        />
      </div>

      {similar.status !== "error" && similar.data?.length !== 0 && (
        <div className="pt-6 md:col-start-1 md:pr-6">
          <SimilarTracks items={similar.data} />
        </div>
      )}

      <AddToCollectionModal
        open={collecting}
        track={{
          appleId,
          title: initial.title,
          artistName: initial.artistName,
          albumTitle: initial.album.title,
          artworkUrl: initial.album.artworkUrl,
          previewUrl: initial.previewUrl,
        }}
        onClose={() => setCollecting(false)}
      />
      <ReviewModal
        open={writing}
        subject={trackSubject(initial)}
        myRating={myRating}
        onClose={() => setWriting(false)}
        onSaved={applyReview}
      />
    </div>
  );
}
