"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { artworkSrc, fallbackGradient } from "@/lib/artwork";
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

      <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {genres.map((genre) => {
          const on = selected.includes(genre.id);
          const cover = artworkSrc(genre.artworkUrl ?? null, 200);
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
                <span className="absolute left-4 top-4 text-base font-bold">{genre.name}</span>
                {on && <CheckBadge className="absolute left-4 top-[50px] size-6" />}
                <span
                  aria-hidden
                  className="absolute right-[-10px] top-[38px] size-14 rotate-[10deg] overflow-hidden rounded-[2px] shadow-[1px_2px_0_rgb(0_0_0/0.12)]"
                  // 표지가 없거나 불러오지 못하면 그라데이션이 보여요
                  style={{ background: fallbackGradient(genre.slug) }}
                >
                  {cover && (
                    <Image
                      src={cover}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                      onError={(e) => {
                        e.currentTarget.style.visibility = "hidden";
                      }}
                    />
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <StepFooter>
        <p className="text-[13px] text-muted" aria-live="polite">
          {selected.length}개 골랐어요
        </p>
        <Button onClick={onNext} disabled={selected.length < MIN_GENRES}>
          다음
        </Button>
      </StepFooter>
    </section>
  );
}
