"use client";

import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { GenreCover } from "@/components/ui/GenreCover";
import { SearchField } from "@/components/ui/SearchField";
import { CoverSkeletons } from "@/components/ui/Skeleton";
import { PopularCollections } from "@/features/collections/components/CollectionListViews";
import { SectionHeader } from "@/features/home/components/SectionHeader";
import { getGenres } from "@/features/onboarding/api";
import { useAsync } from "@/hooks/useAsync";
import { getNewReleases, getWeeklyChart } from "../api";
import { clearRecentSearches, useRecentSearches } from "../recent";
import { CoverCard, RowsSkeleton, TrackRow } from "./items";
import { LoadError } from "./PagedList";

/** 탐색 (디자인: w-07-explore, m-07-explore) */
export function ExploreView() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="text-[22px] font-extrabold tracking-tight sm:text-5xl sm:leading-tight">무엇을 찾고 있나요?</h1>
        <Form role="search" action="/search" prefetch={false} className="max-w-[760px]">
          <SearchField label="곡, 앨범, 아티스트, 사용자 검색" name="q" large />
        </Form>
        <RecentSearches />
      </div>
      <GenreSection />
      <WeeklyChartSection />
      <NewReleaseSection />
      <PopularCollections />
    </div>
  );
}

function RecentSearches() {
  const recent = useRecentSearches();
  if (recent.length === 0) return null;

  return (
    <section aria-labelledby="recent-searches" className="flex items-center gap-2">
      <h2 id="recent-searches" className="shrink-0 text-[13px] text-ink-sub">
        최근 검색
      </h2>
      <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
        {recent.map((q) => (
          <li key={q} className="shrink-0">
            <Link
              href={`/search?${new URLSearchParams({ q })}`}
              prefetch={false}
              className="glass flex h-12 max-w-[200px] items-center rounded-btn px-4 text-[15px] font-medium hover:bg-white/70"
            >
              <span className="truncate">{q}</span>
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" onClick={clearRecentSearches} className="h-12 min-w-12 shrink-0 text-[13px] text-ink-sub hover:text-ink">
        지우기
      </button>
    </section>
  );
}

function GenreSection() {
  const genres = useAsync(getGenres);

  return (
    <section aria-labelledby="explore-genres">
      <SectionHeader id="explore-genres" title="장르별로 보기" />
      {genres.status === "loading" && (
        <div role="status" aria-label="장르를 불러오는 중" className="grid animate-pulse grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="h-[88px] rounded-[20px] bg-ink/10 sm:h-[120px]" />
          ))}
        </div>
      )}
      {genres.status === "error" && <LoadError message="장르를 불러오지 못했어요." onRetry={genres.reload} />}
      {genres.status === "success" && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {genres.data.map((genre) => (
            <li key={genre.id}>
              <Link
                href={`/genres/${genre.slug}`}
                prefetch={false}
                className="glass relative block h-[88px] overflow-hidden rounded-[20px] p-4 text-[15px] font-bold transition hover:bg-white/60 sm:h-[120px] sm:text-lg"
              >
                {genre.name}
                <GenreCover genre={genre} className="-right-2 -bottom-2 size-14 sm:size-[76px]" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** "12월 28일부터 1월 3일까지" */
function weekRange(weekStart: string) {
  const start = new Date(`${weekStart}T00:00:00Z`);
  const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
  const label = (date: Date) => date.toLocaleDateString("ko-KR", { month: "long", day: "numeric", timeZone: "UTC" });
  return `${label(start)}부터 ${label(end)}까지`;
}

const CHART_PREVIEW = 10;

function WeeklyChartSection() {
  const chart = useAsync(getWeeklyChart);
  const [expanded, setExpanded] = useState(false);
  const items = chart.data?.items ?? [];

  return (
    <section aria-labelledby="explore-weekly">
      <div className="flex items-start justify-between gap-4">
        <div className="mb-3">
          <h2 id="explore-weekly" className="text-lg font-bold tracking-tight sm:text-[22px]">
            이번 주 많이 평가된 곡
          </h2>
          {chart.data && <p className="text-[13px] text-ink-sub">{weekRange(chart.data.weekStart)} 평가 수 기준</p>}
        </div>
        {items.length > CHART_PREVIEW && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="-my-2 h-12 min-w-12 shrink-0 text-right text-[13px] text-ink-sub hover:text-ink"
          >
            {expanded ? "접기" : "더보기"}
          </button>
        )}
      </div>
      {chart.status === "loading" && <RowsSkeleton label="차트를 불러오는 중" />}
      {chart.status === "error" && <LoadError message="차트를 불러오지 못했어요." onRetry={chart.reload} />}
      {chart.status === "success" && items.length === 0 && (
        <p className="py-4 text-[15px] text-ink-sub">이번 주에 평가된 곡이 아직 없어요.</p>
      )}
      <ol className="flex flex-col gap-0.5 divide-y divide-line">
        {items.slice(0, expanded ? undefined : CHART_PREVIEW).map((item) => (
          <TrackRow
            key={item.track.appleId}
            track={item.track}
            rating={item.rating}
            rank={item.rank}
            note={`${item.weeklyRatingCount.toLocaleString("ko-KR")}명 평가`}
          />
        ))}
      </ol>
    </section>
  );
}

/** 조건에 맞는 앨범이 없으면 섹션을 숨겨요 */
function NewReleaseSection() {
  const releases = useAsync(getNewReleases);
  if (releases.status === "error" || releases.data?.items.length === 0) return null;

  return (
    <section aria-labelledby="explore-releases">
      <div className="mb-3">
        <h2 id="explore-releases" className="text-lg font-bold tracking-tight sm:text-[22px]">
          평점 높은 신보
        </h2>
        <p className="text-[13px] text-ink-sub">최근 90일 발매, 평가 5개 이상</p>
      </div>
      {releases.status === "loading" && (
        <CoverSkeletons
          label="신보를 불러오는 중"
          count={6}
          className="flex gap-4 overflow-hidden lg:grid lg:grid-cols-6"
          itemClassName="w-[150px] shrink-0 lg:w-auto"
        />
      )}
      {/* relative: 별점의 sr-only 글자가 가로 스크롤 밖으로 나가 화면이 넓어지지 않게 */}
      <ul className="relative -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
        {releases.data?.items.map(({ album, rating }) => (
          <li key={album.appleId} className="w-[150px] shrink-0 snap-start lg:w-auto">
            <CoverCard
              href={`/albums/${album.appleId}`}
              seed={album.appleId}
              artworkUrl={album.artworkUrl}
              title={album.title}
              subtitle={album.artistName}
              rating={rating}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
