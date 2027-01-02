"use client";

import { Button } from "@/components/ui/Button";
import { GenreCover } from "@/components/ui/GenreCover";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import type { Genre } from "../types";
import { CheckBadge, StepFooter, StepHeader } from "./parts";

export const MIN_GENRES = 3;

const GENRE_GRID = "mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4";

type GenreStepProps = {
  /** null이면 불러오는 중이에요 */
  genres: Genre[] | null;
  selected: number[];
  onToggle: (id: number) => void;
  onNext: () => void;
};

/** 1/3 장르 선택 (디자인: w-02-genres) */
export function GenreStep({ genres, selected, onToggle, onNext }: GenreStepProps) {
  return (
    <section>
      <StepHeader step={1} title="좋아하는 장르를 3개 이상 골라 주세요" description="고른 장르로 첫 평가할 곡을 준비해요" />

      {!genres && (
        <SkeletonGroup label="장르를 불러오는 중" className={GENRE_GRID}>
          {Array.from({ length: 12 }, (_, index) => (
            <SkeletonBox key={index} className="h-[88px] rounded-[14px]" />
          ))}
        </SkeletonGroup>
      )}
      <ul className={genres ? GENRE_GRID : "hidden"}>
        {genres?.map((genre) => {
          const on = selected.includes(genre.id);
          return (
            <li key={genre.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onToggle(genre.id)}
                className={`glass relative block h-[88px] w-full overflow-hidden rounded-[14px] text-left transition hover:bg-white/60 ${
                  // ring은 glass의 box-shadow에 덮여서 outline으로 그려요
                  on ? "outline-2 -outline-offset-2 outline-accent" : ""
                }`}
              >
                <span className="absolute left-4 top-4 text-[15px] font-bold">{genre.name}</span>
                {on && <CheckBadge className="absolute left-4 top-[50px] size-6" />}
                <GenreCover genre={genre} className="right-[-10px] top-[38px] size-14" />
              </button>
            </li>
          );
        })}
      </ul>

      <StepFooter>
        <p className="text-[13px] text-ink-sub" aria-live="polite">
          {selected.length}개 골랐어요
        </p>
        <Button onClick={onNext} disabled={selected.length < MIN_GENRES}>
          다음
        </Button>
      </StepFooter>
    </section>
  );
}
