import { mockArtistTracks, mockGenres, mockSearchArtists } from "@/features/onboarding/mock";
import type { GenreSummary, Page } from "@/lib/api/types";
import type { AlbumItem, GenreDetail, GenreTrack, NewReleases, SearchAll, SearchItems, SearchPage, TrackItem, WeeklyChart, TagTrack } from "./types";

const NAMES = ["무드살롱", "온정원", "모래사장밴드", "하린", "해원", "윤가을"];
const TRACKS = mockArtistTracks(NAMES);
const rating = (index: number) => ({ average: 4.4 - (index % 8) / 10, count: 2140 - index * 97 });

const album = (index: number, title: string): AlbumItem => ({
  appleId: `album-${index + 1}`,
  title,
  artistName: NAMES[index % NAMES.length],
  artworkUrl: null,
  releaseDate: `${2026 - index}-11-02`,
});

export const mockWeeklyChart: WeeklyChart = {
  weekStart: "2026-12-28",
  items: [...TRACKS, ...TRACKS.slice(0, 5)].map((track, index) => ({
    rank: index + 1,
    track: { ...track, appleId: `chart-${index + 1}` },
    weeklyRatingCount: 2140 - index * 97,
    rating: rating(index),
  })),
};

export const mockNewReleases: NewReleases = {
  items: ["골목의 끝", "초록 신호", "Paper Moon", "느린 우체통", "바람의 방향", "물수제비"].map((title, index) => ({
    album: album(index, title),
    rating: rating(index),
  })),
};

/** "없음"으로 검색하면 빈 결과를 볼 수 있어요 */
function searchItems(q: string): { [T in keyof SearchItems]: SearchItems[T][] } {
  if (q === "없음") return { TRACK: [], ALBUM: [], ARTIST: [], USER: [] };
  return {
    TRACK: Array.from({ length: 28 }, (_, index): TrackItem => ({
      ...TRACKS[index % TRACKS.length],
      appleId: `search-${index + 1}`,
      title: `${q} ${index + 1}`,
      rating: index % 3 === 2 ? null : rating(index),
    })),
    ALBUM: Array.from({ length: 7 }, (_, index) => album(index, `${q} ${index + 1}집`)),
    ARTIST: mockSearchArtists(q),
    USER: [{ userId: 2, nickname: `${q}좋아`, profileImageUrl: null }],
  };
}

function paged<T>(items: T[], page: number, size = 20): Page<T> {
  const end = (page + 1) * size;
  return { content: items.slice(page * size, end), page, size, totalElements: items.length, hasNext: end < items.length };
}

export function mockSearchAll(q: string): SearchAll {
  const items = searchItems(q);
  return {
    tracks: items.TRACK.slice(0, 5),
    albums: items.ALBUM.slice(0, 5),
    artists: items.ARTIST.slice(0, 5),
    users: items.USER.slice(0, 5),
    partial: false,
  };
}

export function mockSearch<T extends keyof SearchItems>(q: string, type: T, page: number): SearchPage<SearchItems[T]> {
  return { ...paged<SearchItems[T]>(searchItems(q)[type], page), partial: false };
}

export const mockFavoriteGenres: GenreSummary[] = mockGenres.slice(0, 3);

export function mockGenreDetail(slug: string): GenreDetail {
  const { id, name } = mockGenres.find((genre) => genre.slug === slug) ?? mockGenres[0];
  const children = id === 1 ? mockGenres.slice(5, 10).map((genre) => ({ id: genre.id, name: genre.name, slug: genre.slug })) : [];
  return { id, name, slug, parent: null, children, topTags: [], isFavorite: id <= 3 };
}

export function mockGenreTracks(slug: string, page: number): Page<GenreTrack> {
  const tracks = Array.from({ length: 24 }, (_, index) => ({
    track: { ...TRACKS[index % TRACKS.length], appleId: `${slug}-${index + 1}` },
    rating: rating(index),
  }));
  return paged(tracks, page);
}

export function mockTagTracks(page: number): Page<TagTrack> {
  const { content, ...rest } = mockGenreTracks("tag", page);
  return { ...rest, content: content.map((item, index) => ({ ...item, tagCount: Math.max(1, 14 - index) })) };
}
