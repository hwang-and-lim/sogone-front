"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { DetailError } from "@/components/ui/DetailError";
import { CoverSkeletons } from "@/components/ui/Skeleton";
import { COVER_GRID, RowsSkeleton } from "@/features/explore/components/items";
import { PagedList } from "@/features/explore/components/PagedList";
import { useAsync } from "@/hooks/useAsync";
import { getUserProfile, getUserRatings } from "../api";
import type { RatingSort, RatingsQuery, RatingType, UserRating, UserRatingsPage, UserRef } from "../types";
import { RatedCover, ratedItem, ScoreBadge } from "./parts";

const TYPES: { value: RatingType; label: string }[] = [
  { value: "TRACK", label: "곡" },
  { value: "ALBUM", label: "앨범" },
];
const SORTS: { value: RatingSort; label: string }[] = [
  { value: "LATEST", label: "최근 평가순" },
  { value: "SCORE_DESC", label: "별점 높은순" },
  { value: "SCORE_ASC", label: "별점 낮은순" },
];
const LAYOUTS = [
  { value: "covers", label: "표지로 보기" },
  { value: "reviews", label: "리뷰와 보기" },
] as const;

/** 내 평가와 다른 사람의 평가 목록 (디자인: w-15-my-ratings) */
export function RatingsView({ user }: { user: UserRef }) {
  const isMine = user === "me";
  const profile = useAsync(useCallback(() => getUserProfile(user), [user]));
  const [type, setType] = useState<RatingType>("TRACK");
  const [sort, setSort] = useState<RatingSort>("LATEST");
  const [score, setScore] = useState<number | null>(null);
  const [reviewOnly, setReviewOnly] = useState(false);
  const [layout, setLayout] = useState<(typeof LAYOUTS)[number]["value"]>("covers");
  // 별점별 개수는 필터와 상관없어서 종류가 바뀔 때만 불러와요
  const summary = useAsync(useCallback(() => getUserRatings(user, { type, sort: "LATEST" }, 0, 1), [user, type]));

  if (profile.status === "error") {
    return (
      <DetailError
        error={profile.error}
        notFoundCode="USER_NOT_FOUND"
        notFoundTitle="사용자를 찾을 수 없어요"
        failedTitle="평가 목록을 불러오지 못했어요"
      />
    );
  }

  const counts = summary.data ? toCounts(summary.data) : [];
  const total = counts.reduce((sum, item) => sum + item.count, 0);
  const average = total === 0 ? null : counts.reduce((sum, item) => sum + item.score * item.count, 0) / total / 2;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-tight break-words sm:text-4xl">
          {isMine ? "내 평가" : profile.data ? `${profile.data.nickname}님의 평가` : "평가"}
        </h1>
        <p className="mt-2 min-h-6 text-[15px] text-muted">
          {average !== null && `${total.toLocaleString("ko-KR")}${type === "TRACK" ? "곡" : "장"}, 평균 ${average.toFixed(1)}`}
        </p>
      </div>

      <section aria-label="평가 목록" className="glass-card flex flex-col gap-4 rounded-[20px] p-4 sm:p-6">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2">
          <Chips
            label="종류"
            options={TYPES}
            value={type}
            onChange={(next) => {
              setType(next);
              setScore(null);
            }}
          />
          <Chips label="보기 방식" options={LAYOUTS} value={layout} onChange={setLayout} />
        </div>
        {isMine ? (
          total > 0 && (
            <Chips
              label="별점"
              options={[{ value: null, label: "전체" }, ...counts.map((item) => ({ value: item.score, label: `★ ${item.score / 2}`, note: item.count }))]}
              value={score}
              onChange={setScore}
            />
          )
        ) : (
          <Chips
            label="리뷰"
            options={[
              { value: false, label: "전체" },
              { value: true, label: "리뷰만" },
            ]}
            value={reviewOnly}
            onChange={setReviewOnly}
          />
        )}
        <Chips label="정렬" options={SORTS} value={sort} onChange={setSort} />
        <RatingPages key={`${type}:${sort}:${score}:${reviewOnly}`} user={user} type={type} sort={sort} score={score} reviewOnly={reviewOnly} layout={layout} />
      </section>
    </div>
  );
}

/** 별점이 높은 것부터, 평가가 있는 별점만 */
function toCounts({ scoreCounts }: UserRatingsPage) {
  return Object.entries(scoreCounts)
    .map(([score, count]) => ({ score: Number(score), count }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.score - a.score);
}

type RatingPagesProps = RatingsQuery & { user: UserRef; layout: "covers" | "reviews" };

function RatingPages({ user, type, sort, score, reviewOnly, layout }: RatingPagesProps) {
  const fetchPage = useCallback(
    (page: number) => getUserRatings(user, { type, sort, score, reviewOnly }, page),
    [user, type, sort, score, reviewOnly],
  );
  const covers = layout === "covers";

  return (
    <PagedList<UserRating, UserRatingsPage>
      fetchPage={fetchPage}
      getKey={(rating) => rating.ratingId}
      renderItem={(rating) => (covers ? <RatedCover key={rating.ratingId} rating={rating} /> : <RatedRow key={rating.ratingId} rating={rating} />)}
      listClassName={covers ? COVER_GRID : "divide-y divide-line"}
      skeleton={covers ? <CoverSkeletons label="평가를 불러오는 중" count={12} className={COVER_GRID} /> : <RowsSkeleton label="평가를 불러오는 중" />}
      empty={<p className="py-4 text-[15px] text-ink-sub">{reviewOnly ? "아직 남긴 리뷰가 없어요." : "아직 평가가 없어요."}</p>}
      errorMessage={() => "평가 목록을 불러오지 못했어요. 다시 시도해 주세요."}
      header={(first) => (
        <p className="text-[13px] text-muted">
          {first.totalElements.toLocaleString("ko-KR")}
          {type === "TRACK" ? "곡" : "장"}
        </p>
      )}
    />
  );
}

/** 표지 옆에 별점과 리뷰 */
function RatedRow({ rating }: { rating: UserRating }) {
  const item = ratedItem(rating);
  if (!item) return null;
  return (
    <li className="flex flex-col gap-2 py-4">
      <Link href={item.href} prefetch={false} className="group flex items-center gap-4">
        <Artwork seed={item.appleId} artworkUrl={item.artworkUrl} alt="" size={160} sizes="56px" className="w-14 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium group-hover:underline">{item.title}</span>
          <span className="block truncate text-[13px] text-muted">{item.artistName}</span>
        </span>
        <ScoreBadge score={rating.score} />
      </Link>
      {rating.review && <p className="text-[15px] leading-relaxed break-words whitespace-pre-line">{rating.review}</p>}
      {rating.tags.length > 0 && <p className="text-[13px] font-semibold break-words text-ink-sub">{rating.tags.map((tag) => `#${tag.name}`).join(" ")}</p>}
      <p className="text-[13px] text-muted">
        <time dateTime={rating.updatedAt}>{new Date(rating.updatedAt).toLocaleDateString("ko-KR")}</time>
        {!rating.isPublic && (rating.review || rating.tags.length > 0) && ", 나만 보기"}
      </p>
    </li>
  );
}

type ChipsProps<T> = {
  label: string;
  options: readonly { value: T; label: string; note?: number }[];
  value: T;
  onChange: (value: T) => void;
};

function Chips<T extends string | number | boolean | null>({ label, options, value, onChange }: ChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`h-12 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition ${active ? "bg-ink text-white" : "glass text-ink hover:bg-white/70"}`}
          >
            {option.label}
            {option.note !== undefined && <span className={`ml-2 font-normal ${active ? "text-white/70" : "text-muted"}`}>{option.note}</span>}
          </button>
        );
      })}
    </div>
  );
}
