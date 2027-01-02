"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { ApiError } from "@/lib/api/client";
import type { Track } from "@/lib/api/types";
import { completeOnboarding, getGenres } from "../api";
import type { Artist, FavoriteSource, PickedTrack } from "../types";
import { ArtistStep } from "./ArtistStep";
import { GenreStep, MIN_GENRES } from "./GenreStep";
import { MAX_TRACKS, MIN_TRACKS, TrackStep } from "./TrackStep";

/**
 * 장르 → 아티스트 → 좋아하는 곡. 마지막에 한 번에 저장해요 (API 3장).
 * 단계를 방문 기록(?step=)에도 남겨서 브라우저의 뒤로 가기로도 이전 단계로 가요. 고른 것은 그대로 남아요
 */
export function OnboardingFlow() {
  const router = useRouter();
  const genres = useAsync(getGenres);
  const [step, setStep] = useState(1);
  const [genreIds, setGenreIds] = useState<number[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [tracks, setTracks] = useState<PickedTrack[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 새로고침하면 고른 것이 사라져서 1단계부터 다시 시작해요. 주소에 남은 단계도 지워요
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  // 앞으로 가기로 아직 고르지 않은 단계를 건너뛰지 않게, 앞 단계를 마친 만큼만 열어요
  const lastOpenStep = genreIds.length < MIN_GENRES ? 1 : artists.length === 0 ? 2 : 3;
  useEffect(() => {
    const syncStep = () => {
      const requested = Number(new URLSearchParams(window.location.search).get("step")) || 1;
      setStep(Math.min(requested, lastOpenStep));
    };
    window.addEventListener("popstate", syncStep);
    return () => window.removeEventListener("popstate", syncStep);
  }, [lastOpenStep]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const goTo = (next: 2 | 3) => {
    window.history.pushState(null, "", `?step=${next}`);
    setStep(next);
  };
  const goBack = () => window.history.back();

  if (genres.status === "loading") return <GenreStep genres={null} selected={[]} onToggle={() => {}} onNext={() => {}} />;
  if (genres.status === "error")
    return <p className="py-6 text-center text-[15px] text-accent-strong">장르를 불러오지 못했어요. 새로고침해 주세요.</p>;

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
    <div>
      {step === 1 && (
        <GenreStep genres={genres.data} selected={genreIds} onToggle={toggleGenre} onNext={() => goTo(2)} />
      )}
      {step === 2 && (
        <ArtistStep
          genres={pickedGenres}
          selected={artists}
          onToggle={toggleArtist}
          onNext={() => goTo(3)}
          onBack={goBack}
        />
      )}
      {step === 3 && (
        <TrackStep
          artists={artists}
          picked={tracks}
          onToggle={toggleTrack}
          onComplete={complete}
          onBack={goBack}
          submitting={submitting}
          error={error}
        />
      )}
    </div>
  );
}
