import Link from "next/link";
import type { ReactNode } from "react";
import { ArtistAvatar } from "@/components/ui/ArtistAvatar";
import { Artwork } from "@/components/ui/Artwork";
import { RatingBadge } from "@/components/ui/RatingBadge";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import type { RatingSummary, Track, UserSummary } from "@/lib/api/types";
import type { ArtistItem } from "../types";

type TrackRowProps = {
  track: Track;
  rating: RatingSummary | null;
  rank?: number;
  /** 제목 아래 글자. 없으면 가수 이름 */
  subtitle?: string;
  /** 별점 아래에 보이는 작은 글자 (평가 수) */
  note?: string;
};

/** 곡 한 줄 */
export function TrackRow({ track, rating, rank, subtitle, note }: TrackRowProps) {
  return (
    <li>
      <Link href={`/tracks/${track.appleId}`} prefetch={false} className="group flex items-center gap-4 py-2">
        {rank !== undefined && (
          <span className="w-6 shrink-0 text-center text-[15px] font-bold sm:text-base">
            {rank}
            <span className="sr-only">위</span>
          </span>
        )}
        <div className="w-12 shrink-0 sm:w-14">
          <Artwork seed={track.appleId} artworkUrl={track.artworkUrl} alt="" size={160} sizes="56px" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-medium text-ink group-hover:underline">{track.title}</p>
          <p className="truncate text-[13px] text-muted">{subtitle ?? track.artistName}</p>
        </div>
        <div className="shrink-0 text-right">
          <RatingBadge rating={rating} className="text-[15px] text-ink" />
          {note && <p className="text-[13px] text-muted">{note}</p>}
        </div>
      </Link>
    </li>
  );
}

type CoverCardProps = {
  href: string;
  seed: string;
  artworkUrl: string | null;
  title: string;
  subtitle: string;
  rating?: RatingSummary | null;
};

/** 표지 아래에 제목이 있는 카드 (앨범) */
export function CoverCard({ href, seed, artworkUrl, title, subtitle, rating }: CoverCardProps) {
  return (
    <Link href={href} prefetch={false} className="group block">
      <Artwork seed={seed} artworkUrl={artworkUrl} alt="" size={400} sizes="(min-width: 640px) 140px, 45vw" vinyl />
      <p className="mt-2 truncate text-[15px] font-medium text-ink group-hover:underline">{title}</p>
      <p className="truncate text-[13px] text-muted">{subtitle}</p>
      {rating && <RatingBadge rating={rating} className="text-[13px] text-ink" />}
    </Link>
  );
}

export function ArtistRow({ artist }: { artist: ArtistItem }) {
  return (
    <PersonRow href={`/artists/${artist.appleId}`} name={artist.name}>
      <ArtistAvatar seed={artist.appleId} artworkUrl={artist.artworkUrl} className="w-14 shrink-0" />
    </PersonRow>
  );
}

export function UserRow({ user }: { user: UserSummary }) {
  return (
    <PersonRow href={`/users/${user.userId}`} name={user.nickname}>
      <span aria-hidden className="glass grid size-14 shrink-0 place-items-center rounded-full text-lg font-bold">
        {user.nickname.slice(0, 1)}
      </span>
    </PersonRow>
  );
}

function PersonRow({ href, name, children }: { href: string; name: string; children: ReactNode }) {
  return (
    <li>
      <Link href={href} prefetch={false} className="group flex items-center gap-4 py-2">
        {children}
        <span className="min-w-0 truncate text-[15px] font-medium text-ink group-hover:underline">{name}</span>
      </Link>
    </li>
  );
}

export const COVER_GRID = "grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-6";

/** 목록을 불러오는 동안 보이는 자리 */
export function RowsSkeleton({ label, rows = 5 }: { label: string; rows?: number }) {
  return (
    <SkeletonGroup label={label} className="flex flex-col">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-center gap-4 py-2">
          <SkeletonBox className="size-12 shrink-0 rounded-[2px] sm:size-14" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <SkeletonBox className="h-4 w-2/5 rounded" />
            <SkeletonBox className="h-3 w-1/4 rounded" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}
