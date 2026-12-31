import Image from "next/image";
import { artworkSrc, fallbackGradient } from "@/lib/artwork";

/** 둥근 아티스트 사진. 사진이 없으면 그라데이션 */
export function ArtistAvatar({ seed, artworkUrl, className = "" }: { seed: string; artworkUrl: string | null; className?: string }) {
  const src = artworkSrc(artworkUrl, 200);
  return (
    <div
      className={`relative aspect-square overflow-hidden rounded-full bg-artwork ${className}`}
      style={src ? undefined : { background: fallbackGradient(seed) }}
    >
      {src && <Image src={src} alt="" fill sizes="100px" className="object-cover" />}
    </div>
  );
}
