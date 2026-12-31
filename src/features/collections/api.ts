import { ApiError, apiFetch, USE_MOCK } from "@/lib/api/client";
import type { Page, Track } from "@/lib/api/types";
import { mockCollections, mockCreate, mockDelete, mockDetail, mockMine, mockReorder, mockSetItem, mockUpdate } from "./mock";
import type { CollectionCard, CollectionDetail, CollectionInput, CollectionSort } from "./types";

// API 문서 10장 컬렉션

/** 내 컬렉션 전부 (비공개 포함, 최근에 고친 순). containsTrack을 주면 그 곡이 담겼는지도 알려 줘요 */
export async function getMyCollections(containsTrack?: string): Promise<CollectionCard[]> {
  if (USE_MOCK) return mockMine(containsTrack);
  const query = containsTrack ? `?containsTrack=${encodeURIComponent(containsTrack)}` : "";
  return apiFetch<CollectionCard[]>(`/api/me/collections${query}`);
}

/** 공개 컬렉션 둘러보기. 3곡 이상 담긴 것만 나와요 */
export async function getCollections(sort: CollectionSort, page: number, size = 20): Promise<Page<CollectionCard>> {
  if (USE_MOCK) return mockCollections();
  return apiFetch<Page<CollectionCard>>(`/api/collections?sort=${sort}&page=${page}&size=${size}`);
}

/** 사용자의 컬렉션. 내 것이면 비공개도 함께 와요 */
export async function getUserCollections(userId: number, page: number, size = 20): Promise<Page<CollectionCard>> {
  if (USE_MOCK) return mockCollections(userId);
  return apiFetch<Page<CollectionCard>>(`/api/users/${userId}/collections?page=${page}&size=${size}`);
}

/** 없거나 볼 수 없으면 404 COLLECTION_NOT_FOUND */
export async function getCollection(id: string): Promise<CollectionDetail> {
  if (USE_MOCK) return mockDetail(Number(id));
  return apiFetch<CollectionDetail>(`/api/collections/${id}`);
}

/** firstTrack을 주면 만들면서 그 곡을 담아요 */
export async function createCollection(input: CollectionInput, firstTrack?: Track): Promise<CollectionDetail> {
  if (USE_MOCK) return mockCreate(input, firstTrack);
  return apiFetch<CollectionDetail>("/api/collections", { method: "POST", body: { ...input, firstTrackAppleId: firstTrack?.appleId } });
}

export async function updateCollection(id: number, input: CollectionInput) {
  if (USE_MOCK) return mockUpdate(id, input);
  await apiFetch<CollectionDetail>(`/api/collections/${id}`, { method: "PATCH", body: input });
}

export async function deleteCollection(id: number) {
  if (USE_MOCK) return mockDelete(id);
  await apiFetch<void>(`/api/collections/${id}`, { method: "DELETE" });
}

/** 곡을 맨 뒤에 담거나 빼요. 여러 번 불러도 결과는 같아요 */
export async function setCollectionItem(id: number, track: Track, on: boolean) {
  if (USE_MOCK) return mockSetItem(id, track, on);
  if (!on) return apiFetch<void>(`/api/collections/${id}/items/${track.appleId}`, { method: "DELETE" });
  try {
    await apiFetch<void>(`/api/collections/${id}/items`, { method: "POST", body: { appleId: track.appleId } });
  } catch (error) {
    if (!(error instanceof ApiError) || error.code !== "ALREADY_IN_COLLECTION") throw error;
  }
}

/** 지금 담긴 곡 전부를 원하는 순서로 보내요. 곡이 다르면 400 ORDER_MISMATCH */
export async function reorderCollection(id: number, appleIds: string[]) {
  if (USE_MOCK) return mockReorder(id, appleIds);
  await apiFetch<void>(`/api/collections/${id}/items/order`, { method: "PUT", body: { appleIds } });
}

const MESSAGES: Record<string, string> = {
  COLLECTION_LIMIT: "컬렉션은 100개까지 만들 수 있어요.",
  COLLECTION_FULL: "컬렉션 하나에 200곡까지 담을 수 있어요.",
  COLLECTION_NOT_FOUND: "지워진 컬렉션이에요.",
  ORDER_MISMATCH: "다른 곳에서 곡이 바뀌었어요. 취소하고 다시 고쳐 주세요.",
  TRACK_NOT_FOUND: "담을 수 없는 곡이에요.",
  USER_RESTRICTED: "이용이 제한되어 지금은 할 수 없어요.",
  EXTERNAL_API_UNAVAILABLE: "곡 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
};

export function collectionErrorMessage(error: unknown) {
  return (error instanceof ApiError && MESSAGES[error.code]) || "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
}
