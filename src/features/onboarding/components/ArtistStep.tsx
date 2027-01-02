"use client";

import { useCallback, useState } from "react";
import { ArtistAvatar } from "@/components/ui/ArtistAvatar";
import { Button } from "@/components/ui/Button";
import { SearchField } from "@/components/ui/SearchField";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { getOnboardingArtists, searchArtists } from "../api";
import type { Artist, Genre } from "../types";
import { CheckBadge, StepFooter, StepHeader } from "./parts";

const ARTIST_GRID = "grid grid-cols-3 gap-4 sm:grid-cols-5 md:grid-cols-7";

type ArtistStepProps = {
  genres: Genre[];
  selected: Artist[];
  onToggle: (artist: Artist) => void;
  onNext: () => void;
  onBack: () => void;
};

/** 2/3 아티스트 선택 (디자인: w-03-artists) */
export function ArtistStep({ genres, selected, onToggle, onNext, onBack }: ArtistStepProps) {
  const [query, setQuery] = useState("");
  const q = useDebouncedValue(query.trim());
  const searching = q.length >= 2;

  const genreIds = genres.map((g) => g.id).join(",");
  const loadSuggested = useCallback(
    () => getOnboardingArtists(genreIds.split(",").map(Number)).then(uniqueArtists),
    [genreIds],
  );
  const loadSearch = useCallback(() => (q.length >= 2 ? searchArtists(q) : Promise.resolve([])), [q]);

  const suggested = useAsync(loadSuggested);
  const results = useAsync(loadSearch);
  const list = searching ? results : suggested;
  const artists = list.data ? (searching ? list.data : withSelected(list.data, selected)) : [];

  return (
    <section>
      <StepHeader
        step={2}
        onBack={onBack}
        title="즐겨 듣는 아티스트가 있나요?"
        description={`${genres.map((g) => g.name).join(", ")} 아티스트 중에서 1명 이상 골라 주세요.`}
      />

      <div className="mt-8">
        <SearchField label="아티스트 검색" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="mt-8 min-h-[264px]">
        {list.status === "loading" && (
          <SkeletonGroup label="아티스트를 불러오는 중" className={ARTIST_GRID}>
            {Array.from({ length: 14 }, (_, index) => (
              <div key={index} className="flex flex-col items-center gap-2">
                <SkeletonBox className="aspect-square w-full rounded-full" />
                <SkeletonBox className="h-4 w-2/3 rounded" />
              </div>
            ))}
          </SkeletonGroup>
        )}
        {list.status === "error" && (
          <p className="py-6 text-center text-[15px] text-accent-strong">아티스트를 불러오지 못했어요.</p>
        )}
        {list.status === "success" && artists.length === 0 && (
          <p className="py-6 text-center text-[13px] text-ink-sub">
            {searching ? "검색 결과가 없어요." : "보여드릴 아티스트가 없어요. 검색해서 골라 주세요."}
          </p>
        )}
        {list.status === "success" && (
          <ul className={ARTIST_GRID}>
            {artists.map((artist) => {
              const on = selected.some((a) => a.appleId === artist.appleId);
              return (
                <li key={artist.appleId}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => onToggle(artist)}
                    className="group flex w-full flex-col items-center gap-2"
                  >
                    <span className="relative w-full">
                      <ArtistAvatar
                        seed={artist.appleId}
                        artworkUrl={artist.artworkUrl}
                        className="transition group-hover:brightness-105"
                      />
                      {on && (
                        <CheckBadge className="absolute bottom-0 right-0 size-7 ring-2 ring-[#f1f2eb]" />
                      )}
                    </span>
                    <span className="max-w-full truncate text-[15px] font-medium">{artist.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <StepFooter>
        <p className="text-[13px] text-ink-sub" aria-live="polite">
          {selected.length}명 골랐어요
        </p>
        <Button onClick={onNext} disabled={selected.length === 0}>
          다음
        </Button>
      </StepFooter>
    </section>
  );
}

/** 장르를 바꾸거나 검색해서 고른 아티스트도 다시 뺄 수 있게 맨 앞에 보여요 */
function withSelected(suggested: Artist[], selected: Artist[]) {
  return [...selected.filter((s) => !suggested.some((a) => a.appleId === s.appleId)), ...suggested];
}

/** 여러 장르에 겹친 아티스트는 한 번만 보여요 */
function uniqueArtists(groups: { artists: Artist[] }[]) {
  const seen = new Set<string>();
  return groups.flatMap((g) => g.artists).filter((a) => !seen.has(a.appleId) && seen.add(a.appleId));
}
