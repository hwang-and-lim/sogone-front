"use client";

import { useCallback, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { Button } from "@/components/ui/Button";
import { SearchField } from "@/components/ui/SearchField";
import { CheckIcon, CloseIcon, PlusIcon } from "@/components/ui/icons";
import { RowsSkeleton } from "@/features/explore/components/items";
import { useAsync } from "@/hooks/useAsync";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { Track } from "@/lib/api/types";
import { getOnboardingTracks, searchTracks } from "../api";
import type { Artist, FavoriteSource, PickedTrack } from "../types";
import { StepHeader } from "./parts";

export const MIN_TRACKS = 3;
export const MAX_TRACKS = 10;

type TrackStepProps = {
  artists: Artist[];
  picked: PickedTrack[];
  onToggle: (track: Track, source: FavoriteSource) => void;
  onComplete: () => void;
  onBack: () => void;
  submitting: boolean;
  error: string | null;
};

/** 3/3 좋아하는 곡 담기 (디자인: w-04-first-rating) */
export function TrackStep({ artists, picked, onToggle, onComplete, onBack, submitting, error }: TrackStepProps) {
  const [query, setQuery] = useState("");
  const q = useDebouncedValue(query.trim());
  const searching = q.length >= 2;

  // artists는 부모 state라 이 단계에서는 바뀌지 않아요
  const loadSuggested = useCallback(() => getOnboardingTracks(artists), [artists]);
  const loadSearch = useCallback(() => (q.length >= 2 ? searchTracks(q) : Promise.resolve([])), [q]);
  const suggested = useAsync(loadSuggested);
  const results = useAsync(loadSearch);
  const list = searching ? results : suggested;
  const source: FavoriteSource = searching ? "ONBOARDING_SEARCH" : "ONBOARDING_SUGGEST";

  const full = picked.length >= MAX_TRACKS;
  const remaining = MIN_TRACKS - picked.length;

  return (
    <section>
      <StepHeader
        step={3}
        title="좋아하는 곡을 담아 주세요"
        description="3곡 이상 담으면 첫 추천을 보여드려요"
        onBack={onBack}
        backDisabled={submitting}
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <SearchField label="좋아하는 곡이나 아티스트 검색" value={query} onChange={(e) => setQuery(e.target.value)} />

          <p className="mt-8 text-[13px] font-bold">
            {searching ? (
              "검색 결과"
            ) : (
              <>
                고른 아티스트의 인기곡
                {artists.length > 0 && (
                  <span className="font-medium text-ink-sub"> · {artists.map((a) => a.name).join(" · ")}</span>
                )}
              </>
            )}
          </p>

          <div className="mt-3">
            {list.status === "loading" && <RowsSkeleton label="곡을 불러오는 중" />}
            {list.status === "error" && (
              <p className="py-6 text-center text-[15px] text-accent-strong">곡을 불러오지 못했어요.</p>
            )}
            {list.status === "success" && list.data.length === 0 && (
              <p className="py-6 text-center text-[13px] text-ink-sub">
                {searching ? "검색 결과가 없어요." : "좋아하는 곡을 검색해서 담아 주세요."}
              </p>
            )}
            {list.status === "success" && (
              <ul className="flex flex-col gap-0.5">
                {list.data.map((track) => {
                  const on = picked.some((p) => p.appleId === track.appleId);
                  return (
                    <li key={track.appleId} className="flex items-center gap-4 py-2">
                      <Artwork
                        seed={track.appleId}
                        artworkUrl={track.artworkUrl}
                        alt=""
                        sizes="48px"
                        rounded
                        className="w-12 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-semibold">{track.title}</p>
                        <p className="truncate text-[13px] text-ink-sub">{track.artistName}</p>
                      </div>
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={on ? `${track.title} 빼기` : `${track.title} 담기`}
                        disabled={!on && full}
                        onClick={() => onToggle(track, source)}
                        className={`tap-target grid size-9 shrink-0 place-items-center rounded-full transition disabled:opacity-40 ${
                          on
                            ? "bg-accent text-white"
                            : "text-ink shadow-[inset_0_0_0_1.5px_rgb(21_25_26/0.22)] hover:bg-white/60"
                        }`}
                      >
                        {on ? <CheckIcon className="size-4" /> : <PlusIcon className="size-3.5" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <aside className="order-first md:glass md:sticky md:top-24 md:order-none md:card-24 md:card-p-4">
          <p className="text-[13px] font-bold">
            담은 곡{" "}
            <span className="font-medium text-ink-sub">
              {picked.length} / {MAX_TRACKS}
            </span>
          </p>
          {picked.length > 0 && (
            <ul className="mt-3 flex flex-col gap-0.5">
              {picked.map((track) => (
                <li key={track.appleId} className="flex items-center gap-2 py-2">
                  <Artwork
                    seed={track.appleId}
                    artworkUrl={track.artworkUrl}
                    alt=""
                    sizes="40px"
                    rounded
                    className="w-10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold">{track.title}</p>
                    <p className="truncate text-[13px] text-ink-sub">{track.artistName}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`${track.title} 빼기`}
                    onClick={() => onToggle(track, track.source)}
                    className="tap-target grid size-7 shrink-0 place-items-center rounded-full text-ink-sub hover:bg-ink/5 hover:text-ink"
                  >
                    <CloseIcon className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-[13px] text-ink-sub">담은 곡은 마이 페이지의 인생곡이 되고, 비슷한 곡을 바로 추천해 드려요.</p>
          {error && (
            <p role="alert" className="mt-2 text-[13px] font-semibold text-accent-strong">
              {error}
            </p>
          )}
          {remaining > 0 ? (
            <p className="mt-6 grid h-[52px] place-items-center rounded-btn bg-ink/6 text-[15px] font-bold text-ink-sub">
              {remaining}곡 더 담으면 시작할 수 있어요
            </p>
          ) : (
            <Button onClick={onComplete} loading={submitting} className="mt-6 w-full">
              {submitting ? "저장하는 중…" : "소곤 시작하기"}
            </Button>
          )}
        </aside>
      </div>
    </section>
  );
}
