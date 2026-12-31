import { apiFetch, USE_MOCK } from "@/lib/api/client";
import { mockAlbumDetail } from "./mock";
import type { AlbumDetail } from "./types";

/** 5-4 앨범 상세. 없으면 404 ALBUM_NOT_FOUND */
export async function getAlbum(appleId: string): Promise<AlbumDetail> {
  if (USE_MOCK) return mockAlbumDetail(appleId);
  return apiFetch<AlbumDetail>(`/api/albums/${appleId}`);
}
