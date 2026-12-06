"use client";

import { Button } from "@/components/ui/Button";
import { fallbackGradient } from "@/lib/artwork";
import type { Genre } from "../types";
import { CheckBadge, StepFooter, StepHeader } from "./parts";

export const MIN_GENRES = 3;

type GenreStepProps = {
  genres: Genre[];
  selected: number[];
  onToggle: (id: number) => void;
  onNext: () => void;
};

/** 1/3 장르 선택 (디자인: w-02-genres) */
export function GenreStep({ genres, selected, onToggle, onNext }: GenreStepProps) {
  return (
    <section>
      <StepHeader step={1} title="좋아하는 장르를 3개 이상 골라 주세요" description="고른 장르로 첫 평가할 곡을 준비해요" />

      <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {genres.map((genre) => {
          const on = selected.includes(genre.id);
          return (
            <li key={genre.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onToggle(genre.id)}
                className={`glass relative block h-[88px] w-full overflow-hidden rounded-[14px] text-left transition hover:bg-white/60 ${
                  on ? "ring-2 ring-accent ring-inset" : "ring-1 ring-line ring-inset"
                }`}
              >
                <span className="absolute left-[18px] top-[18px] text-base font-bold">{genre.name}</span>
                {on && <CheckBadge className="absolute left-4 top-[50px] size-6" />}
                <span
                  aria-hidden
                  className="absolute right-[-10px] top-[38px] size-14 rotate-[10deg] rounded-[2px] shadow-[1px_2px_0_rgb(0_0_0/0.12)]"
                  style={{ background: fallbackGradient(genre.slug) }}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <StepFooter>
        <p className="text-[13px] text-muted" aria-live="polite">
          {selected.length}개 골랐어요
        </p>
        <Button onClick={onNext} disabled={selected.length < MIN_GENRES} className="px-6">
          다음
        </Button>
      </StepFooter>
    </section>
  );
}
