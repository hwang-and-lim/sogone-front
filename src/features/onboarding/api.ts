import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { Page, Track } from "@/lib/api/types";
import {
  mockArtistTracks,
  mockGenreArtists,
  mockGenres,
  mockSearchArtists,
  mockSearchTracks,
} from "./mock";
import type { Artist, CompleteOnboardingInput, Genre, GenreArtists } from "./types";

/** Apple 장애로 일부만 왔으면 partial: true */
type WithPartial<T> = T & { partial: boolean };

/** 5-1 장르 목록. 온보딩에는 최상위 장르만 보여요 */
export async function getGenres(): Promise<Genre[]> {
  if (USE_MOCK) return mockGenres;
  return apiFetch<Genre[]>("/api/genres");
}

/** 3-1 고른 장르의 온보딩 아티스트 */
export async function getOnboardingArtists(genreIds: number[]): Promise<GenreArtists[]> {
  if (USE_MOCK) return mockGenreArtists(genreIds);
  return apiFetch<GenreArtists[]>(`/api/onboarding/artists?genreIds=${genreIds.join(",")}`);
}

/** 3-2 고른 아티스트의 인기곡 (최대 30곡). mock은 이름으로 곡을 만들어요 */
export async function getOnboardingTracks(artists: Artist[]): Promise<Track[]> {
  if (USE_MOCK) return mockArtistTracks(artists.map((a) => a.name));
  if (artists.length === 0) return [];
  const ids = artists.map((a) => a.appleId).join(",");
  const result = await apiFetch<WithPartial<{ tracks: Track[] }>>(`/api/onboarding/tracks?artistAppleIds=${ids}`);
  return result.tracks;
}

/** 5-2 검색. q는 2자 이상 */
async function search<T>(q: string, type: "TRACK" | "ARTIST") {
  const params = new URLSearchParams({ q, type, page: "0", size: "20" });
  const result = await apiFetch<WithPartial<Page<T>>>(`/api/search?${params}`);
  return result.content;
}

export async function searchArtists(q: string): Promise<Artist[]> {
  if (USE_MOCK) return mockSearchArtists(q);
  return search<Artist>(q, "ARTIST");
}

export async function searchTracks(q: string): Promise<Track[]> {
  if (USE_MOCK) return mockSearchTracks(q);
  return search<Track>(q, "TRACK");
}

/** 3-3 고른 것을 한 번에 저장하고 온보딩 끝내기. 이미 마쳤으면 409 ALREADY_ONBOARDED */
export async function completeOnboarding(input: CompleteOnboardingInput) {
  if (USE_MOCK) return;
  await apiFetch<{ onboarded: boolean }>("/api/onboarding/complete", { method: "POST", body: input });
}
