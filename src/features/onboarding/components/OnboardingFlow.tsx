"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { ApiError } from "@/lib/api/client";
import type { Track } from "@/lib/api/types";
import { completeOnboarding, getGenres } from "../api";
import type { Artist, FavoriteSource, PickedTrack } from "../types";
import { ArtistStep } from "./ArtistStep";
import { GenreStep } from "./GenreStep";
import { MAX_TRACKS, MIN_TRACKS, TrackStep } from "./TrackStep";

/** 장르 → 아티스트 → 좋아하는 곡. 마지막에 한 번에 저장해요 (API 3장) */
export function OnboardingFlow() {
  const router = useRouter();
  const genres = useAsync(getGenres);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [genreIds, setGenreIds] = useState<number[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [tracks, setTracks] = useState<PickedTrack[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = (next: 1 | 2 | 3) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  if (genres.status === "loading") return <p className="py-24 text-center text-sm text-muted">불러오는 중…</p>;
  if (genres.status === "error")
    return <p className="py-24 text-center text-sm text-accent-strong">장르를 불러오지 못했어요. 새로고침해 주세요.</p>;

  // 순서대로 저장돼요 (user_favorite_genres.sort_order)
  const toggleGenre = (id: number) =>
    setGenreIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const toggleArtist = (artist: Artist) =>
    setArtists((list) =>
      list.some((a) => a.appleId === artist.appleId)
        ? list.filter((a) => a.appleId !== artist.appleId)
        : [...list, artist],
    );

  const toggleTrack = (track: Track, source: FavoriteSource) =>
    setTracks((list) => {
      if (list.some((t) => t.appleId === track.appleId)) return list.filter((t) => t.appleId !== track.appleId);
      if (list.length >= MAX_TRACKS) return list;
      return [...list, { ...track, source }];
    });

  const complete = async () => {
    if (tracks.length < MIN_TRACKS) return;
    setSubmitting(true);
    setError(null);
    try {
      await completeOnboarding({
        genreIds,
        artistAppleIds: artists.map((a) => a.appleId),
        favoriteTracks: tracks.map(({ appleId, source }) => ({ appleId, source })),
      });
      router.replace("/");
    } catch (e) {
      if (e instanceof ApiError && e.code === "ALREADY_ONBOARDED") return router.replace("/");
      setError("저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSubmitting(false);
    }
  };

  const pickedGenres = genreIds
    .map((id) => genres.data.find((g) => g.id === id))
    .filter((g) => g !== undefined);

  return (
    <div className="mx-auto max-w-[760px] pt-2 sm:pt-6">
      {step === 1 && (
        <GenreStep genres={genres.data} selected={genreIds} onToggle={toggleGenre} onNext={() => go(2)} />
      )}
      {step === 2 && (
        <ArtistStep
          genres={pickedGenres}
          selected={artists}
          onToggle={toggleArtist}
          onNext={() => go(3)}
          onSkip={() => {
            setArtists([]);
            go(3);
          }}
        />
      )}
      {step === 3 && (
        <TrackStep
          artists={artists}
          picked={tracks}
          onToggle={toggleTrack}
          onComplete={complete}
          submitting={submitting}
          error={error}
        />
      )}
    </div>
  );
}
