"use client";

import Form from "next/form";
import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { SearchField } from "@/components/ui/SearchField";
import { CoverSkeletons } from "@/components/ui/Skeleton";
import { SectionHeader } from "@/features/home/components/SectionHeader";
import { useAsync } from "@/hooks/useAsync";
import { searchAll, searchByType, searchLatestAlbums } from "../api";
import { searchErrorMessage } from "../errors";
import { addRecentSearch } from "../recent";
import { SEARCH_TABS } from "../searchType";
import type { AlbumItem, SearchItems, SearchPage, SearchType } from "../types";
import { ArtistRow, COVER_GRID, CoverCard, RowsSkeleton, TrackRow, UserRow } from "./items";
import { LoadError, PagedList } from "./PagedList";

const MIN_LENGTH = 2;

function searchHref(q: string, type: SearchType) {
  return `/search?${new URLSearchParams(type === "ALL" ? { q } : { q, type })}`;
}

/** 검색 결과 (디자인: w-08-search, m-08-search) */
export function SearchView({ q, type }: { q: string; type: SearchType }) {
  const valid = q.length >= MIN_LENGTH;

  useEffect(() => {
    if (valid) addRecentSearch(q);
  }, [q, valid]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        {/* 넓은 화면에서는 헤더의 검색창을 써요 */}
        <Form key={q} role="search" action="/search" prefetch={false} className="md:hidden">
          <SearchField label="곡, 앨범, 아티스트, 사용자 검색" name="q" defaultValue={q} />
        </Form>
        <h1 className="text-[22px] font-extrabold tracking-tight break-words max-md:sr-only sm:text-5xl sm:leading-tight">
          {q ? `‘${q}’ 검색 결과` : "검색"}
        </h1>
        {valid && (
          <nav aria-label="검색 결과 종류" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <ul className="flex gap-2">
              {SEARCH_TABS.map((tab) => (
                <li key={tab.type} className="shrink-0">
                  <Link
                    href={searchHref(q, tab.type)}
                    // 탭을 여러 번 눌러도 뒤로 가기 한 번이면 검색 전 화면으로 가요
                    replace
                    prefetch={false}
                    aria-current={tab.type === type ? "page" : undefined}
                    className={`flex h-12 min-w-12 items-center justify-center rounded-btn px-4 text-[15px] font-semibold transition ${
                      tab.type === type ? "bg-ink text-white" : "glass text-ink hover:bg-white/70"
                    }`}
                  >
                    {tab.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      {!valid && <Notice>검색어를 {MIN_LENGTH}자 이상 입력해 주세요.</Notice>}
      {valid && type === "ALL" && <AllResults key={q} q={q} />}
      {valid && type === "ALBUM" && <AlbumResults key={q} q={q} />}
      {valid && type !== "ALL" && type !== "ALBUM" && <TypeResults key={`${type}:${q}`} q={q} type={type} />}
    </div>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return <p className="py-4 text-[15px] text-ink-sub">{children}</p>;
}

const PARTIAL_MESSAGE = "음악 정보를 일부만 가져왔어요. 찾는 결과가 없으면 잠시 후 다시 검색해 주세요.";

function AllResults({ q }: { q: string }) {
  const result = useAsync(useCallback(() => searchAll(q), [q]));

  if (result.status === "loading") return <RowsSkeleton label="검색하는 중" />;
  if (result.status === "error") return <LoadError message={searchErrorMessage(result.error)} onRetry={result.reload} />;

  const { tracks, albums, artists, users, partial } = result.data;
  const isEmpty = tracks.length + albums.length + artists.length + users.length === 0;

  return (
    <>
      {partial && <p className="text-[13px] text-ink-sub">{PARTIAL_MESSAGE}</p>}
      {isEmpty && <Notice>검색 결과가 없어요. 다른 검색어로 찾아보세요.</Notice>}
      {artists.length > 0 && (
        <ResultSection q={q} type="ARTIST" title="아티스트">
          <ul className="grid gap-x-6 gap-y-0.5 sm:grid-cols-2">{artists.map(renderers.ARTIST)}</ul>
        </ResultSection>
      )}
      {tracks.length > 0 && (
        <ResultSection q={q} type="TRACK" title="곡">
          <ul className="flex flex-col gap-0.5 divide-y divide-line">{tracks.map(renderers.TRACK)}</ul>
        </ResultSection>
      )}
      {albums.length > 0 && (
        <ResultSection q={q} type="ALBUM" title="앨범">
          <ul className={COVER_GRID}>{albums.map(renderers.ALBUM)}</ul>
        </ResultSection>
      )}
      {users.length > 0 && (
        <ResultSection q={q} type="USER" title="사용자">
          <ul className="grid gap-x-6 gap-y-0.5 sm:grid-cols-2">{users.map(renderers.USER)}</ul>
        </ResultSection>
      )}
    </>
  );
}

function ResultSection({ q, type, title, children }: { q: string; type: SearchType; title: string; children: ReactNode }) {
  const id = `search-${type}`;
  return (
    <section aria-labelledby={id}>
      <SectionHeader id={id} title={title} moreHref={searchHref(q, type)} />
      {children}
    </section>
  );
}

const renderers: { [T in keyof SearchItems]: (item: SearchItems[T]) => ReactNode } = {
  TRACK: (track) => <TrackRow key={track.appleId} track={track} rating={track.rating} />,
  ALBUM: (album) => (
    <li key={album.appleId}>
      <CoverCard
        href={`/albums/${album.appleId}`}
        seed={album.appleId}
        artworkUrl={album.artworkUrl}
        title={album.title}
        subtitle={albumSubtitle(album)}
      />
    </li>
  ),
  ARTIST: (artist) => <ArtistRow key={artist.appleId} artist={artist} />,
  USER: (user) => <UserRow key={user.userId} user={user} />,
};

function albumSubtitle(album: AlbumItem) {
  const year = album.releaseDate?.slice(0, 4);
  return year ? `${album.artistName}, ${year}년` : album.artistName;
}

const LIST_CLASS: Record<ListType, string> = {
  TRACK: "flex flex-col gap-0.5 divide-y divide-line",
  ARTIST: "grid gap-x-6 gap-y-0.5 sm:grid-cols-2",
  USER: "grid gap-x-6 gap-y-0.5 sm:grid-cols-2",
};

const ALBUM_STEP = 18;

/** 최신 출시 순으로 보여 주려고 한 번에 다 받아 두고, "더 보기"는 받은 목록에서 이어서 보여 줘요 */
function AlbumResults({ q }: { q: string }) {
  const result = useAsync(useCallback(() => searchLatestAlbums(q), [q]));
  const [count, setCount] = useState(ALBUM_STEP);

  if (result.status === "loading") return <CoverSkeletons label="검색하는 중" count={12} className={COVER_GRID} />;
  if (result.status === "error") return <LoadError message={searchErrorMessage(result.error)} onRetry={result.reload} />;

  const { albums, partial } = result.data;
  return (
    <div className="flex flex-col gap-2">
      {partial && <p className="text-[13px] text-ink-sub">{PARTIAL_MESSAGE}</p>}
      {albums.length === 0 && <Notice>검색 결과가 없어요. 다른 검색어로 찾아보세요.</Notice>}
      <ul className={COVER_GRID}>{albums.slice(0, count).map(renderers.ALBUM)}</ul>
      {albums.length > count && (
        <Button variant="glass" onClick={() => setCount((prev) => prev + ALBUM_STEP)} className="mt-2 self-center">
          더 보기
        </Button>
      )}
    </div>
  );
}

type ListType = Exclude<keyof SearchItems, "ALBUM">;

function TypeResults<T extends ListType>({ q, type }: { q: string; type: T }) {
  const fetchPage = useCallback((page: number) => searchByType(q, type, page), [q, type]);

  return (
    <PagedList<SearchItems[T], SearchPage<SearchItems[T]>>
      fetchPage={fetchPage}
      getKey={(item) => ("userId" in item ? item.userId : item.appleId)}
      renderItem={renderers[type]}
      listClassName={LIST_CLASS[type]}
      errorMessage={searchErrorMessage}
      empty={<Notice>검색 결과가 없어요. 다른 검색어로 찾아보세요.</Notice>}
      header={(first) => (first.partial ? <p className="text-[13px] text-ink-sub">{PARTIAL_MESSAGE}</p> : null)}
    />
  );
}
