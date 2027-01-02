"use client";

import Link from "next/link";
import { RatingBadge } from "@/components/ui/RatingBadge";
import { usePreviewPlayer } from "@/features/player/PreviewPlayerProvider";
import type { AlbumDetail, AlbumTrack } from "../types";

/** 수록곡. 디스크가 여러 장이면 나눠서 보여 줘요 */
export function AlbumTracks({ album }: { album: AlbumDetail }) {
  const { tracks, trackCount, copyright } = album;
  const discs = [...new Set(tracks.map((track) => track.discNumber ?? 1))];

  return (
    <section aria-labelledby="album-tracks" className="flex min-w-0 flex-col gap-3">
      <h2 id="album-tracks" className="text-lg font-bold sm:text-[22px]">
        수록곡
      </h2>
      {trackCount !== null && trackCount > tracks.length && tracks.length > 0 && (
        <p className="text-[13px] text-ink-sub">
          {trackCount}곡 중 {tracks.length}곡 표시
        </p>
      )}
      {tracks.length === 0 && <p className="text-[13px] text-ink-sub">수록곡 정보가 아직 없어요.</p>}
      {discs.map((disc) => (
        <div key={disc}>
          {discs.length > 1 && <h3 className="pt-2 text-[13px] font-semibold text-ink-sub">디스크 {disc}</h3>}
          <ol className="flex flex-col gap-0.5 divide-y divide-line">
            {tracks
              .filter((track) => (track.discNumber ?? 1) === disc)
              .map((track) => (
                <AlbumTrackRow key={track.appleId} track={track} albumArtist={album.artistDisplayName} />
              ))}
          </ol>
        </div>
      ))}
      {copyright && <p className="pt-2 text-[13px] text-ink-sub">{copyright}</p>}
    </section>
  );
}

function AlbumTrackRow({ track, albumArtist }: { track: AlbumTrack; albumArtist: string }) {
  const playing = usePreviewPlayer().playingId === track.appleId;

  return (
    <li>
      <Link href={`/tracks/${track.appleId}`} prefetch={false} className="group flex min-h-14 items-center gap-2 py-2">
        <span className="w-6 shrink-0 text-[13px] text-ink-sub tabular-nums">{track.trackNumber}</span>
        <span className="min-w-0 flex-1">
          <span
            className={`block truncate text-[15px] group-hover:underline ${playing ? "font-bold text-accent-strong" : "font-medium"}`}
          >
            {track.title}
          </span>
          {track.artistDisplayName !== albumArtist && (
            <span className="block truncate text-[13px] text-ink-sub">{track.artistDisplayName}</span>
          )}
        </span>
        <span className="shrink-0 text-[13px] text-ink-sub tabular-nums">{duration(track.durationMs)}</span>
        <span className="w-12 shrink-0 text-right">
          <RatingBadge rating={track.rating} className="text-[13px]" />
        </span>
      </Link>
    </li>
  );
}

function duration(ms: number | null) {
  if (!ms) return "";
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
