import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { RateResponse, ReviewItem } from "@/features/tracks/types";
import type { Page, TagSummary } from "@/lib/api/types";
import { mockDeleteRating, mockRate, mockReviewLike, mockReviewPage, mockSaveReview, mockSaveTags, mockTagChips } from "./mock";

/** 평가하는 대상. API와 화면 주소에 그대로 들어가요 */
export type RatingTarget = "tracks" | "albums";

/** 6-1 별점 남기기·바꾸기. score는 1~10 */
export async function rate(target: RatingTarget, appleId: string, score: number): Promise<{ ratingId: number }> {
  if (USE_MOCK) return mockRate(appleId, score);
  return apiFetch<RateResponse>(`/api/${target}/${appleId}/rating`, {
    method: "PUT",
    body: target === "tracks" ? { score, source: "TRACK_PAGE" } : { score },
  });
}

/** 6-1 별점 삭제 (리뷰·태그도 함께 지워져요) */
export async function deleteRating(target: RatingTarget, appleId: string) {
  if (USE_MOCK) return mockDeleteRating(appleId);
  await apiFetch<void>(`/api/${target}/${appleId}/rating`, { method: "DELETE" });
}

/** 7장 태그 칩. category는 공식 태그의 분류, 자유 태그면 null */
export type TagChip = TagSummary & { category: "MOOD" | "SITUATION" | "SEASON" | null };

/** 6-2 리뷰 쓰기·고치기. 별점을 먼저 남겨야 해요 */
export async function saveReview(target: RatingTarget, appleId: string, review: string, isPublic: boolean) {
  if (USE_MOCK) return mockSaveReview(appleId, review, isPublic);
  await apiFetch<unknown>(`/api/${target}/${appleId}/rating/review`, { method: "PUT", body: { review, isPublic } });
}

/** 6-2 리뷰만 지우기 (별점은 남아요) */
export async function deleteReview(target: RatingTarget, appleId: string) {
  if (USE_MOCK) return mockSaveReview(appleId, null, true);
  await apiFetch<void>(`/api/${target}/${appleId}/rating/review`, { method: "DELETE" });
}

/** 7장 이 곡에 내가 단 태그를 통째로 바꾸기. 글 없이 태그만 남길 때도 나만 보기를 저장할 수 있게 공개 여부를 함께 보내요 */
export async function saveTags(appleId: string, tags: string[], isPublic: boolean) {
  if (USE_MOCK) return mockSaveTags(appleId, tags, isPublic);
  await apiFetch<TagSummary[]>(`/api/tracks/${appleId}/tags`, { method: "PUT", body: { tags, isPublic } });
}

/** 7장 추천 태그. 곡이 없으면(글쓰기) 내가 쓴 태그와 공식 태그가 와요 */
export async function getTagSuggestions(appleId: string | null): Promise<TagChip[]> {
  if (USE_MOCK) return mockTagChips.slice(0, 8);
  return apiFetch<TagChip[]>(`/api/tags/suggestions${appleId ? `?trackAppleId=${encodeURIComponent(appleId)}` : ""}`);
}

/** 7장 태그 자동완성 (이름이 q로 시작하는 태그, 최대 10개) */
export async function searchTags(q: string): Promise<TagChip[]> {
  if (USE_MOCK) return mockTagChips.filter((tag) => tag.name.startsWith(q));
  return apiFetch<TagChip[]>(`/api/tags/autocomplete?q=${encodeURIComponent(q)}`);
}

export type ReviewSort = "POPULAR" | "LATEST";

/** 6-3 리뷰 목록. 공개 리뷰만 와요 */
export async function getReviews(
  target: RatingTarget,
  appleId: string,
  sort: ReviewSort,
  page: number,
  size = 20,
): Promise<Page<ReviewItem>> {
  if (USE_MOCK) return mockReviewPage(sort, page, size);
  return apiFetch<Page<ReviewItem>>(`/api/${target}/${appleId}/reviews?sort=${sort}&page=${page}&size=${size}`);
}

/** 상세 화면에 미리 보여 줄 인기 리뷰 */
export async function getTopReviews(target: RatingTarget, appleId: string, size = 3): Promise<ReviewItem[]> {
  return (await getReviews(target, appleId, "POPULAR", 0, size)).content;
}

/** 6-4 리뷰 좋아요·취소. 여러 번 불러도 결과는 같아요 */
export async function setReviewLike(
  target: RatingTarget,
  ratingId: number,
  liked: boolean,
): Promise<{ likeCount: number; liked: boolean }> {
  if (USE_MOCK) return mockReviewLike(ratingId, liked);
  return apiFetch(`/api/${target === "tracks" ? "track" : "album"}-ratings/${ratingId}/like`, { method: liked ? "PUT" : "DELETE" });
}
