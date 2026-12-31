import { apiFetch, USE_MOCK } from "@/lib/api/client";
import { mockAlbumDetail } from "./mock";
import type { AlbumDetail } from "./types";

/** 5-4 앨범 상세. 없으면 404 ALBUM_NOT_FOUND */
export async function getAlbum(appleId: string): Promise<AlbumDetail> {
  if (USE_MOCK) return mockAlbumDetail(appleId);
  const album = await apiFetch<AlbumDetail>(`/api/albums/${appleId}`);
  // 태그는 곡에만 달 수 있어요
  return { ...album, myRating: album.myRating && { ...album.myRating, tags: [] } };
}
