import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { GenreSummary, Page } from "@/lib/api/types";
import {
  mockFavoriteGenres,
  mockGenreDetail,
  mockGenreTracks,
  mockNewReleases,
  mockSearch,
  mockSearchAll,
  mockWeeklyChart,
} from "./mock";
import type {
  GenreDetail,
  GenreTrack,
  GenreTrackSort,
  NewReleases,
  SearchAll,
  SearchItems,
  SearchPage,
  WeeklyChart,
} from "./types";

/** 5-2 전체 검색. q는 앞뒤 공백을 빼고 2자 이상 */
export async function searchAll(q: string): Promise<SearchAll> {
  if (USE_MOCK) return mockSearchAll(q);
  return apiFetch<SearchAll>(`/api/search?${new URLSearchParams({ q, type: "ALL" })}`);
}

/** 5-2 종류별 검색 (최대 100개까지) */
export async function searchByType<T extends keyof SearchItems>(
  q: string,
  type: T,
  page: number,
): Promise<SearchPage<SearchItems[T]>> {
  if (USE_MOCK) return mockSearch(q, type, page);
  const params = new URLSearchParams({ q, type, page: String(page), size: "20" });
  return apiFetch<SearchPage<SearchItems[T]>>(`/api/search?${params}`);
}

/** 5-6 이번 주 평가 수 순 */
export async function getWeeklyChart(): Promise<WeeklyChart> {
  if (USE_MOCK) return mockWeeklyChart;
  return apiFetch<WeeklyChart>("/api/charts/weekly?size=20");
}

/** 5-6 최근 90일 안에 나온 앨범 중 평균이 높은 순 */
export async function getNewReleases(): Promise<NewReleases> {
  if (USE_MOCK) return mockNewReleases;
  return apiFetch<NewReleases>("/api/charts/new-releases?size=12");
}

/** 5-1 장르 상세. 없으면 404 GENRE_NOT_FOUND */
export async function getGenre(slug: string): Promise<GenreDetail> {
  if (USE_MOCK) return mockGenreDetail(slug);
  return apiFetch<GenreDetail>(`/api/genres/${encodeURIComponent(slug)}`);
}

/** 5-1 장르의 곡. 하위 장르도 포함하고, 평가가 있는 곡만 나와요 */
export async function getGenreTracks(slug: string, sort: GenreTrackSort, page: number): Promise<Page<GenreTrack>> {
  if (USE_MOCK) return mockGenreTracks(slug, page);
  return apiFetch<Page<GenreTrack>>(`/api/genres/${encodeURIComponent(slug)}/tracks?sort=${sort}&page=${page}&size=20`);
}

/** 즐겨찾는 장르가 하나뿐이면 뺄 수 없어요 (8-2: 1개 이상 보내야 해요) */
export class LastFavoriteGenreError extends Error {}

/** 8-2 즐겨찾는 장르에 넣거나 빼기. API가 목록을 통째로 바꾸는 방식이라 지금 목록을 먼저 받아요 */
export async function setFavoriteGenre(genreId: number, favorite: boolean) {
  const current = USE_MOCK ? mockFavoriteGenres : await apiFetch<GenreSummary[]>("/api/me/favorite-genres");
  const others = current.map((genre) => genre.id).filter((id) => id !== genreId);
  const genreIds = favorite ? [...others, genreId] : others;
  if (genreIds.length === 0) throw new LastFavoriteGenreError();
  if (USE_MOCK) return;
  await apiFetch<GenreSummary[]>("/api/me/favorite-genres", { method: "PUT", body: { genreIds } });
}
