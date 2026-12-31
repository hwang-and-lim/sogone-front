import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import type { TrackDetail } from "../types";

/** 앨범아트와 곡 제목 (디자인: w-10-track 상단) */
export function TrackHero({ track }: { track: TrackDetail }) {
  const year = track.releaseDate?.slice(0, 4);
  const mainArtist = track.artists.find((a) => a.role === "MAIN") ?? track.artists[0];

  return (
    <header className="flex items-center gap-4">
      <div className="w-[84px] shrink-0 sm:w-[110px]">
        <Artwork
          seed={track.album.appleId}
          artworkUrl={track.album.artworkUrl}
          alt={`${track.album.title} 앨범아트`}
          size={300}
          sizes="120px"
          vinyl
          priority
        />
      </div>
      <div className="min-w-0">
        <h1 className="text-[22px] font-bold leading-tight tracking-tight sm:text-4xl sm:font-extrabold">{track.title}</h1>
        <p className="mt-2 text-[15px] font-medium sm:text-[17px] text-ink-sub">
          {mainArtist ? (
            <Link href={`/artists/${mainArtist.appleId}`} prefetch={false} className="hover:underline">
              {track.artistName}
            </Link>
          ) : (
            track.artistName
          )}
        </p>
        <p className="mt-2 text-[13px] text-muted">
          {year && `${year}년 · `}
          <Link href={`/albums/${track.album.appleId}`} prefetch={false} className="hover:underline">
            「{track.album.title}」
          </Link>
        </p>
      </div>
    </header>
  );
}
