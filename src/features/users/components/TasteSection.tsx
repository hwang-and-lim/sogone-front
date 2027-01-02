"use client";

import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { LoadError } from "@/features/explore/components/PagedList";
import { useAsync } from "@/hooks/useAsync";
import { getTasteReport } from "../api";
import type { TasteReport } from "../types";

const TENDENCY = {
  GENEROUS: "별점을 후하게 주는 편이에요",
  BALANCED: "별점을 고르게 주는 편이에요",
  STRICT: "별점을 깐깐하게 주는 편이에요",
};

/** 취향 요약. 나에게만 보여요 */
export function TasteSection({ nickname }: { nickname: string }) {
  const report = useAsync(getTasteReport);

  if (report.status === "loading") {
    return (
      <SkeletonGroup label="취향을 불러오는 중">
        <SkeletonBox className="h-72 rounded-[20px]" />
      </SkeletonGroup>
    );
  }

  return (
    <section aria-labelledby="taste" className="glass-card flex flex-col gap-8 card-20 card-p-4">
      <h2 id="taste" className="text-[13px] text-ink-sub">
        {nickname}님의 취향
      </h2>
      {report.status === "error" ? (
        <LoadError message="취향을 불러오지 못했어요." onRetry={report.reload} />
      ) : report.data.level === "LOCKED" ? (
        <Locked report={report.data} />
      ) : (
        <Summary report={report.data} />
      )}
    </section>
  );
}

function Locked({ report: { ratingCount, nextLevel } }: { report: TasteReport }) {
  const required = nextLevel?.requiredCount ?? 30;
  return (
    <div className="-mt-5 flex flex-col gap-3">
      <p className="text-[22px] leading-snug font-extrabold tracking-tight">
        {nextLevel?.remaining ?? Math.max(0, required - ratingCount)}곡만 더 평가하면 취향을 알려 드려요
      </p>
      <Bar ratio={ratingCount / required} strong />
      <p className="text-[13px] text-ink-sub">
        {ratingCount} / {required}곡
      </p>
    </div>
  );
}

function Summary({ report: { keyword, scoreDistribution, topGenres = [] } }: { report: TasteReport }) {
  const tendency = scoreDistribution && TENDENCY[scoreDistribution.tendency];
  const topRatio = topGenres[0]?.ratio || 1;
  return (
    <>
      <div className="-mt-5 flex flex-col gap-3">
        <p className="text-[22px] leading-snug font-extrabold tracking-tight break-words">{keyword ?? tendency}</p>
        {keyword && tendency && <p className="text-[15px] text-ink-sub">{tendency}</p>}
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        {topGenres.length > 0 && (
          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="text-[15px] font-bold">많이 평가한 장르</h3>
            <ul className="flex flex-col gap-0.5">
              {topGenres.map(({ genre, ratio }, index) => (
                <li key={genre.id} className="grid h-8 grid-cols-[96px_1fr_40px] items-center gap-2">
                  <span className="truncate text-[15px] font-medium">{genre.name}</span>
                  {/* 가장 많은 장르를 기준으로 길이를 맞춰요 */}
                  <Bar ratio={ratio / topRatio} strong={index === 0} />
                  <span className="text-right text-[13px] text-ink-sub">{Math.round(ratio * 100)}%</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {scoreDistribution && <Distribution {...scoreDistribution} />}
      </div>
    </>
  );
}

function Bar({ ratio, strong }: { ratio: number; strong: boolean }) {
  return (
    <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-ink/10">
      <span className={`block h-full rounded-full ${strong ? "bg-ink" : "bg-ink-sub"}`} style={{ width: `${Math.min(1, ratio) * 100}%` }} />
    </span>
  );
}

function Distribution({ histogram, average }: { histogram: number[]; average: number | null }) {
  const max = Math.max(1, ...histogram);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-[15px] font-bold">별점 분포</h3>
        {average !== null && (
          <p className="text-[13px] text-ink-sub">
            평균 <strong className="text-ink">{average.toFixed(1)}</strong>
          </p>
        )}
      </div>
      <ul className="flex h-28 items-end gap-2">
        {histogram.map((count, index) => (
          <li key={index} className="flex h-full flex-1 items-end">
            <span className="sr-only">
              {((index + 1) / 2).toFixed(1)}점 {count}개
            </span>
            <span aria-hidden className={`w-full rounded-t-[2px] ${count === max ? "bg-ink" : "bg-ink/20"}`} style={{ height: `${Math.max(2, (count / max) * 100)}%` }} />
          </li>
        ))}
      </ul>
      <p aria-hidden className="flex justify-between text-[13px] text-ink-sub">
        <span>0.5</span>
        <span>5.0</span>
      </p>
    </div>
  );
}
