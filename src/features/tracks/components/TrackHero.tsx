import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { ArtistLinks } from "@/features/artists/components/ArtistLinks";
import type { TrackDetail } from "../types";

/** 앨범아트와 곡 제목 (디자인: w-10-track 상단) */
export function TrackHero({ track }: { track: TrackDetail }) {
  const year = track.releaseDate?.slice(0, 4);

  return (
    <header className="flex items-center gap-4">
      <div className="w-[84px] shrink-0 sm:w-[110px]">
        <Artwork
          seed={track.album.appleId}
          artworkUrl={track.album.artworkUrl}
          alt={`${track.album.title} 앨범아트`}
          sizes="120px"
          vinyl
          priority
        />
      </div>
      <div className="min-w-0">
        <h1 className="text-[22px] font-bold leading-tight tracking-tight sm:text-5xl sm:leading-tight sm:font-extrabold">{track.title}</h1>
        <p className="text-[15px] leading-8 font-medium text-ink-sub">
          <ArtistLinks displayName={track.artistName} artists={track.artists} />
        </p>
        <p className="text-[13px] leading-8 text-ink-sub">
          {year && `${year}년 · `}
          {/* 누르는 영역은 아티스트 이름과 겹치지 않게 아래로 넓혀요 */}
          <Link
            href={`/albums/${track.album.appleId}`}
            prefetch={false}
            className="relative inline-block before:absolute before:top-0 before:left-0 before:h-12 before:w-full before:min-w-12 hover:underline"
          >
            「{track.album.title}」
          </Link>
        </p>
      </div>
    </header>
  );
}
