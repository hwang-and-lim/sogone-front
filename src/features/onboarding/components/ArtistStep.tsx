"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAsync } from "@/hooks/useAsync";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { getOnboardingArtists, searchArtists } from "../api";
import type { Artist, Genre } from "../types";
import { ArtistAvatar, CheckBadge, SearchField, StepFooter, StepHeader } from "./parts";

type ArtistStepProps = {
  genres: Genre[];
  selected: Artist[];
  onToggle: (artist: Artist) => void;
  onNext: () => void;
  onSkip: () => void;
};

/** 2/3 아티스트 선택 (디자인: w-03-artists) */
export function ArtistStep({ genres, selected, onToggle, onNext, onSkip }: ArtistStepProps) {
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

  return (
    <section>
      <StepHeader
        step={2}
        title="즐겨 듣는 아티스트가 있나요?"
        description={`${genres.map((g) => g.name).join(", ")} 아티스트 중에서 보여드려요. 건너뛰어도 괜찮아요.`}
      />

      <div className="mt-5">
        <SearchField label="아티스트 검색" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="mt-6 min-h-[264px]">
        {list.status === "loading" && <p className="py-10 text-center text-sm text-muted">불러오는 중…</p>}
        {list.status === "error" && (
          <p className="py-10 text-center text-sm text-accent-strong">아티스트를 불러오지 못했어요.</p>
        )}
        {list.status === "success" && list.data.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">
            {searching ? "검색 결과가 없어요." : "보여드릴 아티스트가 없어요."}
          </p>
        )}
        {list.status === "success" && (
          <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-5 md:grid-cols-7">
            {list.data.map((artist) => {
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
                    <span className="max-w-full truncate text-sm font-medium">{artist.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <StepFooter>
        <button type="button" onClick={onSkip} className="h-11 text-[15px] text-muted hover:text-ink">
          건너뛰기
        </button>
        <Button onClick={onNext} disabled={selected.length === 0} className="px-6">
          다음
        </Button>
      </StepFooter>
    </section>
  );
}

/** 여러 장르에 겹친 아티스트는 한 번만 보여요 */
function uniqueArtists(groups: { artists: Artist[] }[]) {
  const seen = new Set<string>();
  return groups.flatMap((g) => g.artists).filter((a) => !seen.has(a.appleId) && seen.add(a.appleId));
}
