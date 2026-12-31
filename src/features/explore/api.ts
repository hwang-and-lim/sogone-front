import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { GenreSummary, Page, TagSummary } from "@/lib/api/types";
import {
  mockFavoriteGenres,
  mockGenreDetail,
  mockGenreTracks,
  mockNewReleases,
  mockSearch,
  mockSearchAll,
  mockTagTracks,
  mockWeeklyChart,
} from "./mock";
import type {
  AlbumItem,
  GenreDetail,
  GenreTrack,
  GenreTrackSort,
  NewReleases,
  SearchAll,
  SearchItems,
  SearchPage,
  TagTrack,
  WeeklyChart,
} from "./types";

const ALL_ALBUMS = 5;

/** 5-2 전체 검색. q는 앞뒤 공백을 빼고 2자 이상. 앨범은 최신 출시 순으로 바꿔서 줘요 */
export async function searchAll(q: string): Promise<SearchAll> {
  const [all, latest] = await Promise.all([
    USE_MOCK ? mockSearchAll(q) : apiFetch<SearchAll>(`/api/search?${new URLSearchParams({ q, type: "ALL" })}`),
    // 전체 검색은 앨범을 5개만 줘서 그 안에서 정렬하면 최신 앨범이 빠져요. 실패하면 받은 5개만 정렬해요
    searchLatestAlbums(q).catch(() => null),
  ]);
  return { ...all, albums: latest ? latest.albums.slice(0, ALL_ALBUMS) : sortByLatest(all.albums) };
}

/** 앨범 검색 결과를 모두(최대 100개) 받아 최신 출시 순으로 정렬해요. API에 정렬 옵션이 없어요 */
export async function searchLatestAlbums(q: string): Promise<{ albums: AlbumItem[]; partial: boolean }> {
  const first = await searchByType(q, "ALBUM", 0, 50);
  const second = first.hasNext ? await searchByType(q, "ALBUM", 1, 50) : null;
  return {
    albums: sortByLatest([...first.content, ...(second?.content ?? [])]),
    partial: first.partial || (second?.partial ?? false),
  };
}

/** 출시일(YYYY-MM-DD)이 없는 앨범은 맨 뒤로 */
function sortByLatest(albums: AlbumItem[]) {
  return albums.toSorted((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? ""));
}

/** 5-2 종류별 검색 (최대 100개까지) */
export async function searchByType<T extends keyof SearchItems>(
  q: string,
  type: T,
  page: number,
  size = 20,
): Promise<SearchPage<SearchItems[T]>> {
  if (USE_MOCK) return mockSearch(q, type, page);
  const params = new URLSearchParams({ q, type, page: String(page), size: String(size) });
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

/** 태그 이름. 없거나 운영자가 숨긴 태그면 404 TAG_NOT_FOUND */
export async function getTag(tagId: string): Promise<TagSummary> {
  if (USE_MOCK) return { id: Number(tagId), name: "새벽감성" };
  return apiFetch<TagSummary>(`/api/tags/${encodeURIComponent(tagId)}`);
}

/** 7-3 태그의 곡. 이 태그를 단 사람이 많은 순 */
export async function getTagTracks(tagId: string, page: number): Promise<Page<TagTrack>> {
  if (USE_MOCK) return mockTagTracks(page);
  return apiFetch<Page<TagTrack>>(`/api/tags/${encodeURIComponent(tagId)}/tracks?page=${page}&size=20`);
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
