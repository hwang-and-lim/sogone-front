import { apiFetch, USE_MOCK } from "@/lib/api/client";
import { mockArtistAlbums, mockArtistDetail, mockFollow } from "./mock";
import type { ArtistAlbumsPage, ArtistDetail } from "./types";

/** 5-5 아티스트 상세. 없으면 404 ARTIST_NOT_FOUND */
export async function getArtist(appleId: string): Promise<ArtistDetail> {
  if (USE_MOCK) return mockArtistDetail(appleId);
  return apiFetch<ArtistDetail>(`/api/artists/${appleId}`);
}

/** 5-5 디스코그래피 더보기 */
export async function getArtistAlbums(appleId: string, cursor: string): Promise<ArtistAlbumsPage> {
  if (USE_MOCK) return mockArtistAlbums();
  return apiFetch<ArtistAlbumsPage>(`/api/artists/${appleId}/albums?cursor=${encodeURIComponent(cursor)}`);
}

/** 아티스트 팔로우·취소. 여러 번 불러도 결과는 같아요 */
export async function setArtistFollow(appleId: string, following: boolean) {
  if (USE_MOCK) return mockFollow(appleId, following);
  await apiFetch<void>(`/api/artists/${appleId}/follow`, { method: following ? "PUT" : "DELETE" });
}
