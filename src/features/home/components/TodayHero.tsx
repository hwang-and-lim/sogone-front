"use client";

import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { BookmarkIcon, PauseIcon, PlayIcon, StarIcon } from "@/components/ui/icons";
import { usePreviewPlayer } from "@/features/player/PreviewPlayerProvider";
import { reportListen } from "@/lib/api/events";
import { reportImpression } from "../api";
import type { RecommendationItem } from "../types";

type TodayHeroProps = {
  item: RecommendationItem;
  inWishlist: boolean;
  onToggleWishlist: () => void;
};

export function TodayHero({ item, inWishlist, onToggleWishlist }: TodayHeroProps) {
  const { track, rating, reason } = item;
  const player = usePreviewPlayer();
  const playing = player.playingId === track.appleId;

  const handlePreview = () => {
    if (!track.previewUrl) return;
    if (!playing) {
      reportImpression(item.impressionId, "PREVIEW");
      reportListen({ appleId: track.appleId, eventType: "PREVIEW_PLAY", screen: "HOME" });
    }
    player.toggle(track.appleId, track.previewUrl);
  };

  return (
    <section
      aria-labelledby="today-title"
      className="grid items-center gap-6 md:grid-cols-[minmax(0,340px)_1fr]"
    >
      <Link
        href={`/tracks/${track.appleId}`}
        prefetch={false}
        onClick={() => reportImpression(item.impressionId, "CLICK")}
        className="w-full max-w-[340px]"
        tabIndex={-1}
        aria-hidden
      >
        <Artwork
          seed={track.appleId}
          artworkUrl={track.artworkUrl}
          alt=""
          size={1000}
          sizes="(min-width: 768px) 300px, 85vw"
          vinyl
          priority
        />
      </Link>

      <div>
        <p className="text-[13px] font-medium text-ink-sub sm:text-sm">오늘의 추천</p>
        <h1 id="today-title" className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl sm:leading-tight">
          <Link
            href={`/tracks/${track.appleId}`}
            prefetch={false}
            onClick={() => reportImpression(item.impressionId, "CLICK")}
            className="hover:underline hover:decoration-2 hover:underline-offset-8"
          >
            {track.title}
          </Link>
        </h1>
        <p className="mt-2 text-[15px] text-ink-sub sm:text-base">{track.artistName}</p>

        {rating?.average != null && (
          <p className="mt-6 flex items-center gap-2">
            <StarIcon className="size-[18px] text-accent" />
            <span className="text-lg font-bold text-accent-strong">
              <span className="sr-only">평균 별점 </span>
              {rating.average.toFixed(1)}
            </span>
            <span className="text-[13px] text-ink-sub">
              평균 별점 · {rating.count.toLocaleString("ko-KR")}명 평가
            </span>
          </p>
        )}

        <p className="mt-2 text-sm text-ink sm:text-[15px]">{reason}</p>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePreview}
            disabled={!track.previewUrl}
            title={track.previewUrl ? undefined : "미리듣기를 제공하지 않는 곡이에요"}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgb(222_66_33/0.25),inset_0_1px_0_rgb(255_255_255/0.35)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
            {playing ? "일시정지" : "미리듣기"}
          </button>
          <button
            type="button"
            onClick={onToggleWishlist}
            aria-pressed={inWishlist}
            className="inline-flex h-12 items-center gap-2 glass rounded-full px-6 text-[15px] font-semibold text-ink transition hover:bg-white/70 aria-pressed:text-accent-strong"
          >
            <BookmarkIcon filled={inWishlist} className="size-4" />
            들어볼래요
          </button>
        </div>
      </div>
    </section>
  );
}
