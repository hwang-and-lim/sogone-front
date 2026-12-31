import Image from "next/image";
import { ARTWORK_QUALITY, artworkSrc, fallbackGradient } from "@/lib/artwork";

type ArtworkProps = {
  /** 그라데이션 색을 정하는 값 (보통 appleId) */
  seed: string;
  artworkUrl: string | null;
  alt: string;
  /** 화면에 보이는 너비 (next/image sizes 속성) */
  sizes: string;
  /** 오른쪽 뒤로 LP가 살짝 보이게 */
  vinyl?: boolean;
  priority?: boolean;
  /** 모서리를 6px 둥글게 (작은 목록 표지) */
  rounded?: boolean;
  className?: string;
};

/** 정사각형 앨범아트. 부모 너비를 꽉 채워요 */
export function Artwork({
  seed,
  artworkUrl,
  alt,
  sizes,
  vinyl = false,
  priority = false,
  rounded = false,
  className = "",
}: ArtworkProps) {
  const src = artworkSrc(artworkUrl);

  return (
    <div className={`relative aspect-square ${vinyl ? "mr-[13.8%]" : ""} ${className}`}>
      {vinyl && (
        <div
          aria-hidden
          data-vinyl
          className="vinyl-disc absolute inset-y-[3%] left-[22%] aspect-square"
        />
      )}
      <div
        className={`relative size-full overflow-hidden bg-artwork ${
          rounded ? "rounded-md" : "rounded-[2px] shadow-[1px_2px_0_rgb(0_0_0/0.12)]"
        }`}
        style={src ? undefined : { background: fallbackGradient(seed) }}
      >
        {src && (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            quality={ARTWORK_QUALITY}
            priority={priority}
            className="object-cover"
          />
        )}
      </div>
    </div>
  );
}
