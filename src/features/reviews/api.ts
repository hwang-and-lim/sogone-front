import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { TagSummary } from "@/lib/api/types";
import { mockSaveReview, mockTagChips } from "./mock";

/** 7장 태그 칩. category는 공식 태그의 분류, 자유 태그면 null */
export type TagChip = TagSummary & { category: "MOOD" | "SITUATION" | "SEASON" | null };

/** 6-2 리뷰 쓰기·고치기. 별점을 먼저 남겨야 해요 */
export async function saveReview(appleId: string, review: string, isPublic: boolean) {
  if (USE_MOCK) return mockSaveReview(appleId, review, isPublic);
  await apiFetch<unknown>(`/api/tracks/${appleId}/rating/review`, { method: "PUT", body: { review, isPublic } });
}

/** 6-2 리뷰만 지우기 (별점은 남아요) */
export async function deleteReview(appleId: string) {
  if (USE_MOCK) return mockSaveReview(appleId, null, true);
  await apiFetch<void>(`/api/tracks/${appleId}/rating/review`, { method: "DELETE" });
}

/** 7장 이 곡에 내가 단 태그를 통째로 바꾸기 */
export async function saveTags(appleId: string, tags: string[]) {
  if (USE_MOCK) return;
  await apiFetch<TagSummary[]>(`/api/tracks/${appleId}/tags`, { method: "PUT", body: { tags } });
}

/** 7장 리뷰 쓰기 추천 칩 (최대 8개) */
export async function getTagSuggestions(appleId: string): Promise<TagChip[]> {
  if (USE_MOCK) return mockTagChips.slice(0, 8);
  return apiFetch<TagChip[]>(`/api/tags/suggestions?trackAppleId=${encodeURIComponent(appleId)}`);
}

/** 7장 태그 자동완성 (이름이 q로 시작하는 태그, 최대 10개) */
export async function searchTags(q: string): Promise<TagChip[]> {
  if (USE_MOCK) return mockTagChips.filter((tag) => tag.name.startsWith(q));
  return apiFetch<TagChip[]>(`/api/tags/autocomplete?q=${encodeURIComponent(q)}`);
}
