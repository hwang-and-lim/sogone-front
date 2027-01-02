"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CheckIcon, PlusIcon } from "@/components/ui/icons";
import { useAsync } from "@/hooks/useAsync";
import { ApiError } from "@/lib/api/client";
import { getGenre, getGenreTracks, LastFavoriteGenreError, setFavoriteGenre } from "../api";
import type { GenreDetail, GenreTrack, GenreTrackSort } from "../types";
import { RowsSkeleton, TrackRow } from "./items";
import { LoadError, PagedList } from "./PagedList";

const SORTS: { value: GenreTrackSort; label: string }[] = [
  { value: "POPULAR", label: "인기순" },
  { value: "TOP_RATED", label: "평점순" },
  { value: "LATEST", label: "최신순" },
];

/** 장르 상세 (디자인: w-09-genre-detail, m-09-genre-detail) */
export function GenreView({ slug }: { slug: string }) {
  const genre = useAsync(useCallback(() => getGenre(slug), [slug]));
  const [sort, setSort] = useState<GenreTrackSort>("POPULAR");

  if (genre.status === "loading") return <RowsSkeleton label="장르를 불러오는 중" />;
  if (genre.status === "error") {
    if (genre.error instanceof ApiError && genre.error.code === "GENRE_NOT_FOUND") {
      return (
        <div className="flex flex-col items-start gap-2 py-4">
          <p className="text-[15px] text-ink-sub">없는 장르예요.</p>
          <Link href="/explore" className="flex h-12 items-center text-[15px] font-semibold hover:underline">
            탐색으로 가기
          </Link>
        </div>
      );
    }
    return <LoadError message="장르를 불러오지 못했어요." onRetry={genre.reload} />;
  }

  const { name, parent, children } = genre.data;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link href={parent ? `/genres/${parent.slug}` : "/explore"} prefetch={false} className="flex h-12 min-w-12 items-center self-start text-[15px] text-ink-sub hover:text-ink">
          ← {parent?.name ?? "탐색"}
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[22px] font-extrabold tracking-tight sm:text-5xl sm:leading-tight">{name}</h1>
          <FavoriteButton genre={genre.data} />
        </div>
        {children.length > 0 && (
          <ul aria-label="하위 장르" className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {children.map((child) => (
              <li key={child.id} className="shrink-0">
                <Link
                  href={`/genres/${child.slug}`}
                  prefetch={false}
                  className="glass flex h-12 min-w-12 items-center justify-center rounded-btn px-4 text-[15px] font-medium hover:bg-white/70"
                >
                  {child.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <section aria-labelledby="genre-tracks" className="flex flex-col gap-3">
        <h2 id="genre-tracks" className="text-lg font-bold tracking-tight sm:text-[22px]">
          평가된 곡
        </h2>
        <div role="group" aria-label="정렬" className="flex gap-2">
          {SORTS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={sort === value}
              onClick={() => setSort(value)}
              className={`h-12 min-w-12 rounded-btn px-4 text-[15px] font-semibold transition ${
                sort === value ? "bg-ink text-white" : "glass text-ink hover:bg-white/70"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <GenreTracks key={sort} slug={slug} sort={sort} />
      </section>
    </div>
  );
}

function GenreTracks({ slug, sort }: { slug: string; sort: GenreTrackSort }) {
  return (
    <PagedList<GenreTrack>
      fetchPage={useCallback((page: number) => getGenreTracks(slug, sort, page), [slug, sort])}
      getKey={(item) => item.track.appleId}
      renderItem={({ track, rating }) => (
        <TrackRow key={track.appleId} track={track} rating={rating} note={`${rating.count.toLocaleString("ko-KR")}명 평가`} />
      )}
      listClassName="flex flex-col gap-0.5 divide-y divide-line"
      errorMessage={() => "곡을 불러오지 못했어요. 잠시 후 다시 시도해 주세요."}
      empty={
        <p className="py-4 text-[15px] text-ink-sub">
          {sort === "TOP_RATED" ? "평가가 10개 이상인 곡이 아직 없어요." : "이 장르에는 평가된 곡이 아직 없어요."}
        </p>
      }
    />
  );
}

function FavoriteButton({ genre }: { genre: GenreDetail }) {
  const [favorite, setFavorite] = useState(genre.isFavorite);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = async () => {
    setBusy(true);
    setError(null);
    try {
      await setFavoriteGenre(genre.id, !favorite);
      setFavorite(!favorite);
    } catch (e) {
      setError(
        e instanceof LastFavoriteGenreError
          ? "즐겨찾는 장르는 1개 이상 있어야 해요."
          : "저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <Button variant="glass" aria-pressed={favorite} onClick={toggle} disabled={busy} className="font-semibold">
        {favorite ? <CheckIcon className="size-[18px] text-accent" /> : <PlusIcon className="size-[18px]" />}
        즐겨찾는 장르
      </Button>
    </div>
  );
}
