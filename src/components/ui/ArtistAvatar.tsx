import Image from "next/image";
import { ARTWORK_QUALITY, artworkSrc, fallbackGradient } from "@/lib/artwork";

type ArtistAvatarProps = {
  seed: string;
  artworkUrl: string | null;
  /** 화면에 보일 가장 큰 너비(px) */
  size?: number;
  className?: string;
};

/** 둥근 아티스트 사진. 사진이 없으면 그라데이션 */
export function ArtistAvatar({ seed, artworkUrl, size = 100, className = "" }: ArtistAvatarProps) {
  const src = artworkSrc(artworkUrl);
  return (
    <div
      className={`relative aspect-square overflow-hidden rounded-full bg-artwork ${className}`}
      style={src ? undefined : { background: fallbackGradient(seed) }}
    >
      {src && <Image src={src} alt="" fill sizes={`${size}px`} quality={ARTWORK_QUALITY} className="object-cover" />}
    </div>
  );
}
