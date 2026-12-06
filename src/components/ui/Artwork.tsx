import Image from "next/image";
import { artworkSrc, fallbackGradient } from "@/lib/artwork";

type ArtworkProps = {
  /** 그라데이션 색을 정하는 값 (보통 appleId) */
  seed: string;
  artworkUrl: string | null;
  alt: string;
  /** 요청할 이미지 크기(px) */
  size: number;
  /** next/image sizes 속성 */
  sizes: string;
  /** 오른쪽 뒤로 LP가 살짝 보이게 */
  vinyl?: boolean;
  priority?: boolean;
  className?: string;
};

/** 정사각형 앨범아트. 부모 너비를 꽉 채워요 */
export function Artwork({
  seed,
  artworkUrl,
  alt,
  size,
  sizes,
  vinyl = false,
  priority = false,
  className = "",
}: ArtworkProps) {
  const src = artworkSrc(artworkUrl, size);

  return (
    <div className={`relative aspect-square ${vinyl ? "mr-[16%]" : ""} ${className}`}>
      {vinyl && (
        <div
          aria-hidden
          className="absolute inset-y-[2%] left-[20%] aspect-square rounded-full bg-[radial-gradient(circle,#3a3a3a_0_14%,#1c1c1c_15%_100%)] shadow-md"
        />
      )}
      <div
        className="relative size-full overflow-hidden rounded-[2px] bg-artwork shadow-[1px_2px_0_rgb(0_0_0/0.12)]"
        style={src ? undefined : { background: fallbackGradient(seed) }}
      >
        {src && (
          <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
        )}
      </div>
    </div>
  );
}
