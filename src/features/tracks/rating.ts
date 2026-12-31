import type { RatingDetail } from "./types";

/** 내 별점을 바꿨을 때 분포·평균·평가 수를 화면에서 바로 고쳐요 (서버 통계는 비동기로 갱신돼요) */
export function applyMyScore(rating: RatingDetail, before: number | null, after: number | null): RatingDetail {
  const histogram = [...rating.histogram];
  if (before) histogram[before - 1] = Math.max(0, histogram[before - 1] - 1);
  if (after) histogram[after - 1] += 1;
  const count = histogram.reduce((sum, n) => sum + n, 0);
  const total = histogram.reduce((sum, n, index) => sum + n * (index + 1), 0);
  // 1~10점을 0.5~5.0으로 바꿔 소수 첫째 자리까지
  const average = count === 0 ? null : Math.round((total / count / 2) * 10) / 10;
  return { ...rating, histogram, count, average };
}

/** 1~10점 분포를 1~5점 다섯 칸으로 묶어요 (0.5점은 1점 칸) */
export function toFiveStars(histogram: number[]) {
  return [1, 2, 3, 4, 5].map((star) => histogram[star * 2 - 2] + histogram[star * 2 - 1]);
}

/** 1~10점을 "4.5" 같은 화면 값으로 */
export function scoreLabel(score: number) {
  return (score / 2).toFixed(1);
}
