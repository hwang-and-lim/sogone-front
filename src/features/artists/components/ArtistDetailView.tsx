"use client";

import Link from "next/link";
import { type ReactNode, useCallback, useState } from "react";
import { ArtistAvatar } from "@/components/ui/ArtistAvatar";
import { Button } from "@/components/ui/Button";
import { DetailError } from "@/components/ui/DetailError";
import { CheckIcon, ChevronDownIcon, PlusIcon, StarIcon } from "@/components/ui/icons";
import { CoverCard, TrackRow } from "@/features/explore/components/items";
import { useAsync } from "@/hooks/useAsync";
import { albumKind } from "@/lib/albumKind";
import { getArtist, getArtistAlbums, setArtistFollow } from "../api";
import type { ArtistDetail } from "../types";

const TRACKS_SHOWN = 5;
const ALBUMS_SHOWN = 6;

/** 아티스트 상세 (디자인: w-12-artist, m-12-artist) */
export function ArtistDetailView({ appleId }: { appleId: string }) {
  const artist = useAsync(useCallback(() => getArtist(appleId), [appleId]));

  if (artist.status === "loading") return <ArtistDetailSkeleton />;
  if (artist.status === "error") {
    return (
      <DetailError
        error={artist.error}
        notFoundCode="ARTIST_NOT_FOUND"
        notFoundTitle="아티스트를 찾을 수 없어요"
        failedTitle="아티스트 정보를 불러오지 못했어요"
      />
    );
  }

  const { topTracks, albums, similarArtists, partial } = artist.data;
  return (
    <div className="flex flex-col gap-8">
      <ArtistHeader artist={artist.data} />
      {partial && <p className="text-[13px] text-ink-sub">지금은 음악 정보를 다 가져올 수 없어서 일부만 보여 드려요.</p>}
      <div className="grid items-start gap-8 md:grid-cols-2">
        {topTracks.length > 0 && <TopTracks items={topTracks} />}
        {albums.length > 0 && <Discography artist={artist.data} />}
      </div>
      {similarArtists.length > 0 && <SimilarArtists artists={similarArtists} />}
    </div>
  );
}

function ArtistHeader({ artist }: { artist: ArtistDetail }) {
  const { appleId, name, artworkUrl, genres, stats } = artist;
  const [following, setFollowing] = useState(artist.isFollowing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 받아 온 팔로워 수에는 그때의 내 팔로우가 들어 있어요
  const followers = Math.max(0, stats.followerCount + Number(following) - Number(artist.isFollowing));

  // 화면을 먼저 바꾸고, 실패하면 되돌려요
  const toggle = async () => {
    const next = !following;
    setBusy(true);
    setError(null);
    setFollowing(next);
    try {
      await setArtistFollow(appleId, next);
    } catch {
      setFollowing(!next);
      setError(next ? "팔로우하지 못했어요. 다시 눌러 주세요." : "팔로우를 취소하지 못했어요. 다시 눌러 주세요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <header className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-64 items-center gap-4 sm:gap-6">
          <ArtistAvatar seed={appleId} artworkUrl={artworkUrl} size={120} className="w-24 shrink-0 sm:w-[120px]" />
          <div className="min-w-0">
            <p className="text-[13px] text-ink-sub">아티스트</p>
            <h1 className="text-[22px] leading-tight font-bold tracking-tight break-words sm:text-5xl sm:leading-tight sm:font-extrabold">{name}</h1>
            {genres.length > 0 && (
              <p className="flex flex-wrap gap-x-2 text-[15px] text-ink-sub">
                {genres.map((genre) => (
                  <Link key={genre.id} href={`/genres/${genre.slug}`} prefetch={false} className="tap-target hover:underline">
                    {genre.name}
                  </Link>
                ))}
              </p>
            )}
          </div>
        </div>
        <Button variant={following ? "on" : "primary"} aria-pressed={following} onClick={toggle} disabled={busy}>
          {following ? <CheckIcon className="size-[18px]" /> : <PlusIcon className="size-[18px]" />}
          {following ? "팔로잉" : "팔로우"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <dl className="flex gap-8">
        <Stat label="평균 별점">
          <StarIcon className="size-4 text-accent" />
          {stats.rating.average == null ? "-" : stats.rating.average.toFixed(1)}
        </Stat>
        <Stat label="평가 수">{stats.rating.count.toLocaleString("ko-KR")}</Stat>
        <Stat label="팔로워">{followers.toLocaleString("ko-KR", { notation: "compact" })}</Stat>
      </dl>
    </header>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[13px] text-ink-sub">{label}</dt>
      <dd className="flex items-center gap-2 text-[22px] font-extrabold">{children}</dd>
    </div>
  );
}

type SectionProps = { id: string; title: string; onMore?: () => void; children: ReactNode };

function Section({ id, title, onMore, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <h2 id={id} className="text-lg font-bold tracking-tight sm:text-[22px]">
          {title}
        </h2>
        {onMore && (
          <button type="button" onClick={onMore} className="-my-2 h-12 min-w-12 shrink-0 text-right text-[13px] text-ink-sub hover:text-ink">
            더보기
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function TopTracks({ items }: { items: ArtistDetail["topTracks"] }) {
  const [all, setAll] = useState(false);
  return (
    <Section id="top-tracks" title="인기 곡" onMore={!all && items.length > TRACKS_SHOWN ? () => setAll(true) : undefined}>
      <ul className="flex flex-col gap-0.5">
        {(all ? items : items.slice(0, TRACKS_SHOWN)).map(({ track, rating }) => (
          <TrackRow key={track.appleId} track={track} rating={rating} subtitle={track.albumTitle} />
        ))}
      </ul>
    </Section>
  );
}

function Discography({ artist }: { artist: ArtistDetail }) {
  const [all, setAll] = useState(false);
  const [more, setMore] = useState<{ albums: ArtistDetail["albums"]; cursor: string | null }>({
    albums: [],
    cursor: artist.albumsNextCursor,
  });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  // 페이지 사이에 같은 앨범이 오면 한 번만 보여 줘요
  const albums = [...new Map([...artist.albums, ...more.albums].map((album) => [album.appleId, album])).values()];
  const hasMore = albums.length > ALBUMS_SHOWN || more.cursor !== null;

  const loadMore = async () => {
    if (!more.cursor) return;
    setLoading(true);
    setFailed(false);
    try {
      const page = await getArtistAlbums(artist.appleId, more.cursor);
      setMore((prev) => ({ albums: [...prev.albums, ...page.albums], cursor: page.nextCursor }));
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section id="discography" title="앨범" onMore={!all && hasMore ? () => setAll(true) : undefined}>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {(all ? albums : albums.slice(0, ALBUMS_SHOWN)).map((album) => (
          <li key={album.appleId} className="min-w-0">
            <CoverCard
              href={`/albums/${album.appleId}`}
              seed={album.appleId}
              artworkUrl={album.artworkUrl}
              title={album.title}
              subtitle={[album.releaseDate?.slice(0, 4), albumKind(album.title, album.isSingle)].filter(Boolean).join(" ")}
              rating={album.rating}
            />
          </li>
        ))}
      </ul>
      {failed && (
        <p role="alert" className="text-center text-[15px] font-semibold text-accent-strong">
          앨범을 더 불러오지 못했어요. 다시 눌러 주세요.
        </p>
      )}
      {all && more.cursor && (
        <Button variant="quiet" onClick={loadMore} loading={loading} className="mt-2 self-center">
          {loading ? "불러오는 중" : "더 보기"}
          {!loading && <ChevronDownIcon className="size-[18px]" />}
        </Button>
      )}
    </Section>
  );
}

function SimilarArtists({ artists }: { artists: ArtistDetail["similarArtists"] }) {
  return (
    <Section id="similar-artists" title="비슷한 아티스트">
      <ul className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-10">
        {artists.map((artist) => (
          <li key={artist.appleId} className="min-w-0">
            <Link href={`/artists/${artist.appleId}`} prefetch={false} className="group block text-center">
              <ArtistAvatar seed={artist.appleId} artworkUrl={artist.artworkUrl} size={120} />
              <p className="mt-2 truncate text-[15px] font-medium group-hover:underline">{artist.name}</p>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** 아티스트 정보를 불러오는 동안 보여 주는 자리 */
export function ArtistDetailSkeleton() {
  return (
    <div role="status" aria-label="아티스트 정보를 불러오는 중" className="flex animate-pulse flex-col gap-8">
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="size-24 shrink-0 rounded-full bg-ink/10 sm:size-[120px]" />
        <div className="h-10 w-48 rounded bg-ink/10" />
      </div>
      <div className="h-[52px] w-56 rounded bg-ink/10" />
      <div className="grid gap-8 md:grid-cols-2">
        <div className="h-80 rounded-card bg-ink/10" />
        <div className="h-80 rounded-card bg-ink/10" />
      </div>
    </div>
  );
}
