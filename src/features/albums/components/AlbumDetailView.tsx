"use client";

import { useCallback, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { DetailError } from "@/components/ui/DetailError";
import { PauseIcon, PencilIcon, PlayIcon, StarIcon } from "@/components/ui/icons";
import { ArtistLinks } from "@/features/artists/components/ArtistLinks";
import { usePreviewPlayer } from "@/features/player/PreviewPlayerProvider";
import { getTopReviews } from "@/features/reviews/api";
import { MyScoreInput } from "@/features/reviews/components/MyScoreInput";
import { ReviewModal } from "@/features/reviews/components/ReviewModal";
import { albumSubject } from "@/features/reviews/subject";
import { useMyRating } from "@/features/reviews/useMyRating";
import { ReviewPreview } from "@/features/tracks/components/TrackMainSections";
import { ListenLinks } from "@/features/tracks/components/TrackSidebarSections";
import { hasReview, myRatingKey } from "@/features/tracks/rating";
import { useAsync } from "@/hooks/useAsync";
import { albumKind } from "@/lib/albumKind";
import { reportListen } from "@/lib/api/events";
import { getAlbum } from "../api";
import type { AlbumDetail, AlbumTrack } from "../types";
import { AlbumDetailSkeleton } from "./AlbumDetailSkeleton";
import { AlbumTracks } from "./AlbumTracks";

/** 앨범 상세 (디자인: w-11-album, m-11-album) */
export function AlbumDetailView({ appleId }: { appleId: string }) {
  const album = useAsync(useCallback(() => getAlbum(appleId), [appleId]));

  if (album.status === "loading") return <AlbumDetailSkeleton />;
  if (album.status === "error") {
    return (
      <DetailError
        error={album.error}
        notFoundCode="ALBUM_NOT_FOUND"
        notFoundTitle="앨범을 찾을 수 없어요"
        failedTitle="앨범 정보를 불러오지 못했어요"
      />
    );
  }
  return <AlbumContent key={myRatingKey(appleId, album.data.myRating)} album={album.data} />;
}

function AlbumContent({ album }: { album: AlbumDetail }) {
  const { appleId } = album;
  const [writing, setWriting] = useState(false);
  const reviews = useAsync(useCallback(() => getTopReviews("albums", appleId), [appleId]));
  const { rating, myRating, busy, error, changeScore, applyReview } = useMyRating({
    target: "albums",
    appleId,
    initialRating: album.rating,
    initialMyRating: album.myRating,
    onReviewsChanged: reviews.reload,
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="grid items-start gap-6 md:grid-cols-2">
        <Artwork
          seed={appleId}
          artworkUrl={album.artworkUrl}
          alt={`${album.title} 앨범아트`}
          sizes="(min-width: 768px) 420px, 85vw"
          vinyl
          priority
        />

        <div className="flex min-w-0 flex-col gap-8">
          <header className="flex flex-col gap-3">
            <p className="text-[13px] text-ink-sub">{albumKind(album.title, album.single)}</p>
            <h1 className="text-[22px] leading-tight font-bold tracking-tight break-words sm:text-5xl sm:leading-tight sm:font-extrabold">
              {album.title}
            </h1>
            <p className="text-[15px] font-semibold">
              <ArtistLinks displayName={album.artistDisplayName} artists={album.artists} />
            </p>
            <p className="text-[13px] text-ink-sub">{albumFacts(album)}</p>
            {album.partial && (
              <p className="text-[13px] text-ink-sub">지금은 음악 정보를 다 가져올 수 없어서 일부만 보여 드려요.</p>
            )}
          </header>

          <div>
            <p className="text-[13px] text-ink-sub">평균 별점</p>
            <p className="flex items-center gap-2 text-[22px] font-extrabold">
              <StarIcon className="size-5 text-accent" />
              {rating.average == null ? "-" : rating.average.toFixed(1)}
              <span className="text-[13px] font-normal text-ink-sub">{rating.count.toLocaleString("ko-KR")}명 평가</span>
            </p>
            <div className="max-w-[340px]">
              <MyScoreInput
                target="albums"
                myScore={myRating?.score ?? null}
                busy={busy}
                error={error}
                onRate={changeScore}
                onDelete={() => changeScore(null)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <FirstPreviewButton tracks={album.tracks} />
            <Button variant="glass" onClick={() => setWriting(true)} disabled={busy} className="font-semibold">
              <PencilIcon className="size-[18px]" />
              {hasReview(myRating) ? "리뷰 고치기" : "리뷰 남기기"}
            </Button>
          </div>

          <ListenLinks links={album.links} />
        </div>
      </div>

      <div className="grid items-start gap-8 md:grid-cols-2">
        <AlbumTracks album={album} />
        <ReviewPreview
          target="albums"
          appleId={appleId}
          reviews={reviews}
          total={rating.reviewCount}
        />
      </div>

      <ReviewModal
        open={writing}
        subject={albumSubject(album)}
        myRating={myRating}
        onClose={() => setWriting(false)}
        onSaved={applyReview}
      />
    </div>
  );
}

/** "2024년 11월 6일 발매, 10곡, 41분" */
function albumFacts({ releaseDate, trackCount, tracks }: AlbumDetail) {
  const facts: string[] = [];
  if (releaseDate) {
    const [year, month, day] = releaseDate.split("-").map(Number);
    facts.push(`${year}년 ${month}월 ${day}일 발매`);
  }
  const total = trackCount ?? tracks.length;
  if (total > 0) facts.push(`${total}곡`);
  const minutes = Math.round(tracks.reduce((sum, track) => sum + (track.durationMs ?? 0), 0) / 60000);
  // 일부 곡만 왔으면 전체 길이를 알 수 없어요
  if (minutes > 0 && tracks.length >= total) facts.push(`${minutes}분`);
  return facts.join(", ");
}

function FirstPreviewButton({ tracks }: { tracks: AlbumTrack[] }) {
  const player = usePreviewPlayer();
  const first = tracks.find((track) => track.previewUrl);
  if (!first?.previewUrl) return <Button disabled>미리듣기 없음</Button>;

  const { appleId, previewUrl } = first;
  const playing = player.playingId === appleId;
  const toggle = () => {
    if (!playing) reportListen({ appleId, eventType: "PREVIEW_PLAY", screen: "ALBUM" });
    player.toggle(appleId, previewUrl);
  };

  return (
    <Button onClick={toggle} className="font-semibold">
      {playing ? <PauseIcon className="size-[18px]" /> : <PlayIcon className="size-[18px]" />}
      {playing ? "미리듣기 멈추기" : first === tracks[0] ? "첫 곡 미리듣기" : "미리듣기"}
    </Button>
  );
}
