"use client";

import { useState } from "react";
import { StarIcon } from "./icons";

type StarRatingInputProps = {
  /** 1~10 (0.5점 단위). 없으면 null */
  value: number | null;
  onChange: (score: number) => void;
  disabled?: boolean;
};

/** 별 다섯 개, 반 칸씩 눌러 0.5~5.0점을 고르는 입력. 별 한 칸이 48px이고, 첫 별이 글자 시작선에 맞게 8px 당겨요 */
export function StarRatingInput({ value, onChange, disabled = false }: StarRatingInputProps) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value ?? 0;

  return (
    <div role="radiogroup" aria-label="내 별점" className="-ml-2 flex" onMouseLeave={() => setHover(null)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = Math.min(Math.max(shown - (star - 1) * 2, 0), 2) / 2; // 0, 0.5, 1
        return (
          <span key={star} className="relative grid size-12 place-items-center">
            <StarIcon className="size-8 text-ink/15" />
            <span aria-hidden className="absolute inset-0 grid place-items-center overflow-hidden">
              <span
                className="grid h-full w-12 place-items-center overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }}
              >
                <StarIcon className="size-8 text-accent" />
              </span>
            </span>
            {[star * 2 - 1, star * 2].map((score) => (
              <button
                key={score}
                type="button"
                role="radio"
                aria-checked={value === score}
                aria-label={`${(score / 2).toFixed(1)}점`}
                disabled={disabled}
                onMouseEnter={() => setHover(score)}
                onFocus={() => setHover(score)}
                onBlur={() => setHover(null)}
                onClick={() => onChange(score)}
                className={`absolute inset-y-0 w-1/2 cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed ${
                  score % 2 === 1 ? "left-0" : "right-0"
                }`}
              />
            ))}
          </span>
        );
      })}
    </div>
  );
}
