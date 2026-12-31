"use client";

import Image from "next/image";
import { ARTWORK_QUALITY, artworkSrc, fallbackGradient } from "@/lib/artwork";

type GenreCoverProps = {
  genre: { slug: string; artworkUrl?: string | null };
  /** 카드 안에서의 위치와 크기 */
  className: string;
};

/** 장르 카드 모서리에 기울어져 보이는 앨범 표지. 부모는 relative overflow-hidden이어야 해요 */
export function GenreCover({ genre, className }: GenreCoverProps) {
  const cover = artworkSrc(genre.artworkUrl ?? null);
  return (
    <span
      aria-hidden
      className={`absolute rotate-[10deg] overflow-hidden rounded-[2px] shadow-[1px_2px_0_rgb(0_0_0/0.12)] ${className}`}
      // 표지가 없거나 불러오지 못하면 그라데이션이 보여요
      style={{ background: fallbackGradient(genre.slug) }}
    >
      {cover && (
        <Image
          src={cover}
          alt=""
          fill
          sizes="80px"
          quality={ARTWORK_QUALITY}
          className="object-cover"
          onError={(e) => {
            e.currentTarget.style.visibility = "hidden";
          }}
        />
      )}
    </span>
  );
}
