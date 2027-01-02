"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CloseIcon, PencilIcon } from "@/components/ui/icons";
import { PagedList } from "@/features/explore/components/PagedList";
import { getGenres } from "@/features/onboarding/api";
import { useAsync } from "@/hooks/useAsync";
import { getPosts } from "../api";
import type { CommunityPost, PostFilter, PostPeriod, PostSort } from "../types";
import { POST_TYPES } from "./parts";
import { PostItem, PostsSkeleton } from "./PostItem";

/** 인기순은 기간도 함께 골라요 */
const SORTS: { sort: PostSort; period: PostPeriod; label: string }[] = [
  { sort: "HOT", period: "DAY", label: "오늘 인기순" },
  { sort: "HOT", period: "WEEK", label: "이번 주 인기순" },
  { sort: "HOT", period: "MONTH", label: "이번 달 인기순" },
  { sort: "LATEST", period: "WEEK", label: "최신순" },
  { sort: "TASTE", period: "WEEK", label: "내 취향순" },
];
const DEFAULT_SORT = SORTS[1];
const LATEST = SORTS[3];
const PATH = "/community";

const sortValue = ({ sort, period }: Pick<PostFilter, "sort" | "period">) => (sort === "HOT" ? `HOT-${period}` : sort);

function readFilter(query: string): PostFilter {
  const params = new URLSearchParams(query);
  const { sort, period } = SORTS.find((item) => sortValue(item) === params.get("sort")) ?? DEFAULT_SORT;
  return {
    type: POST_TYPES.find((item) => item.value === params.get("type"))?.value ?? "RECOMMEND",
    genre: params.get("genre"),
    sort,
    period,
    tag: params.get("tag"),
  };
}

/** 커뮤니티 글 목록. 고른 조건은 주소에 남아서 새로고침하거나 공유해도 그대로예요 */
export function CommunityView() {
  const pathname = usePathname();
  const current = useSearchParams().toString();
  const [query, setQuery] = useState(current);
  // 다른 화면에 가 있는 동안에는 그 화면의 주소라서 따라가지 않아요. 돌아왔을 때 보던 목록이 그대로 있게 해요
  if (pathname === PATH && query !== current) setQuery(current);
  const filter = readFilter(query);

  const change = (next: Partial<PostFilter>) => {
    const merged = { ...filter, ...next };
    const params = new URLSearchParams({ type: merged.type, sort: sortValue(merged) });
    if (merged.genre) params.set("genre", merged.genre);
    if (merged.tag) params.set("tag", merged.tag);
    // 서버에 다시 묻지 않고 주소만 바꿔요
    window.history.replaceState(null, "", `${PATH}?${params}`);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[22px] font-extrabold tracking-tight sm:text-5xl sm:leading-tight">커뮤니티</h1>
        <Link
          href={`/community/write?type=${filter.type}`}
          prefetch={false}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-btn bg-accent px-6 text-[15px] font-semibold text-white hover:brightness-105"
        >
          <PencilIcon className="size-[18px]" />
          {filter.type === "RECOMMEND" ? "추천 글 쓰기" : "글쓰기"}
        </Link>
      </div>

      <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[176px_minmax(0,1fr)]">
        <GenreFilter value={filter.genre} onChange={(genre) => change({ genre })} />

        <div className="min-w-0 lg:max-w-[760px]">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div role="group" aria-label="글 종류" className="flex gap-6">
              {POST_TYPES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filter.type === value}
                  onClick={() => change({ type: value })}
                  className={`h-12 min-w-12 border-b-2 text-[15px] font-semibold ${
                    filter.type === value ? "border-accent text-ink" : "border-transparent text-ink-sub hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <select
              aria-label="정렬"
              value={sortValue(filter)}
              onChange={(event) => {
                const next = SORTS.find((item) => sortValue(item) === event.target.value) ?? DEFAULT_SORT;
                change({ sort: next.sort, period: next.period });
              }}
              className="h-12 cursor-pointer bg-transparent text-[15px] text-ink-sub hover:text-ink"
            >
              {SORTS.map((item) => (
                <option key={sortValue(item)} value={sortValue(item)}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {filter.tag && (
            <button
              type="button"
              onClick={() => change({ tag: null })}
              aria-label={`#${filter.tag} 태그 필터 지우기`}
              className="mt-2 inline-flex h-12 max-w-full items-center gap-2 rounded-btn bg-ink px-4 text-[15px] font-semibold text-white"
            >
              <span className="truncate">#{filter.tag}</span>
              <CloseIcon className="size-4 shrink-0" />
            </button>
          )}

          <PostPages
            key={`${filter.type}:${filter.genre}:${sortValue(filter)}:${filter.tag}`}
            query={query}
            onShowLatest={() => change({ sort: LATEST.sort, period: LATEST.period })}
          />
        </div>
      </div>
    </div>
  );
}

function PostPages({ query, onShowLatest }: { query: string; onShowLatest: () => void }) {
  const filter = readFilter(query);
  const fetchPage = useCallback((page: number) => getPosts(readFilter(query), page), [query]);

  return (
    <PagedList<CommunityPost>
      fetchPage={fetchPage}
      getKey={(post) => post.postId}
      renderItem={(post) => <PostItem key={post.postId} post={post} />}
      listClassName="flex flex-col gap-0.5 divide-y divide-line"
      skeleton={<PostsSkeleton />}
      errorMessage={() => "글을 불러오지 못했어요. 다시 시도해 주세요."}
      empty={
        <div className="flex flex-col items-start gap-4 py-6">
          <p className="text-[15px] text-ink-sub">
            {filter.sort === "HOT" ? "이 기간에 올라온 글이 없어요." : "아직 글이 없어요. 첫 글을 남겨 보세요."}
          </p>
          {filter.sort === "HOT" && (
            <Button variant="glass" onClick={onShowLatest}>
              최신순으로 보기
            </Button>
          )}
        </div>
      }
    />
  );
}

/** 넓은 화면에서는 왼쪽 세로 목록, 좁은 화면에서는 옆으로 넘기는 칩 */
function GenreFilter({ value, onChange }: { value: string | null; onChange: (genre: string | null) => void }) {
  const genres = useAsync(getGenres);
  const options = [
    { slug: null, name: "전체" },
    { slug: "favorites", name: "즐겨찾는 장르" },
    ...(genres.data ?? []),
  ];
  return (
    <div
      role="group"
      aria-label="장르"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:sticky lg:top-24 lg:flex-col lg:self-start lg:overflow-visible"
    >
      {options.map(({ slug, name }) => {
        const active = value === slug;
        return (
          <button
            key={slug ?? "all"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(slug)}
            className={`h-12 min-w-12 shrink-0 rounded-btn px-4 text-left text-[15px] whitespace-nowrap transition ${
              active ? "font-bold max-lg:bg-ink max-lg:text-white lg:glass" : "font-medium max-lg:glass hover:bg-white/50"
            }`}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
