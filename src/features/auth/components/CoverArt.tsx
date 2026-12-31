"use client";

import Image from "next/image";
import { useState } from "react";
import { getGenres } from "@/features/onboarding/api";
import { useAsync } from "@/hooks/useAsync";
import { artworkSrc, fallbackGradient } from "@/lib/artwork";

/** 장르 표지 중 서로 다른 두 장을 골라요. 화면을 열 때마다 달라져요 */
async function pickCovers(): Promise<string[]> {
  const genres = await getGenres();
  const covers = [...new Set(genres.flatMap((genre) => artworkSrc(genre.artworkUrl ?? null, 300) ?? []))];
  const first = Math.floor(Math.random() * covers.length);
  const second = (first + 1 + Math.floor(Math.random() * (covers.length - 1))) % covers.length;
  return covers.length < 2 ? covers : [covers[first], covers[second]];
}

/** 로그인 화면 위쪽의 기울어진 앨범 두 장과 뒤로 보이는 LP */
export function CoverArt() {
  const { data: covers } = useAsync(pickCovers);

  return (
    <div aria-hidden className="relative h-[150px] w-[220px]">
      <div className="absolute left-[70px] top-[6px] size-[136px] rounded-full bg-[radial-gradient(circle,#e9e7df_0_6%,#3a3a3a_7%_15%,#1c1c1c_16%_100%)] shadow-lg" />
      <Cover
        seed="sogone-a"
        src={covers?.[1]}
        className="left-[8px] top-[18px] size-[118px] -rotate-[8deg] shadow-[0_12px_28px_rgb(21_25_26/0.22)]"
      />
      <Cover
        seed="sogone-b"
        src={covers?.[0]}
        className="left-[54px] top-[10px] size-[124px] rotate-[6deg] shadow-[0_14px_32px_rgb(21_25_26/0.25)]"
      />
    </div>
  );
}

/** 표지를 다 불러올 때까지, 또는 불러오지 못하면 그라데이션이 보여요 */
function Cover({ seed, src, className }: { seed: string; src?: string; className: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`absolute ${className}`} style={{ background: fallbackGradient(seed) }}>
      {src && (
        <Image
          src={src}
          alt=""
          fill
          sizes="124px"
          loading="eager"
          onLoad={() => setLoaded(true)}
          className={`object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
