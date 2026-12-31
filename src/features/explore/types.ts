import type { Album, GenreSummary, Page, RatingSummary, TagSummary, Track, UserSummary } from "@/lib/api/types";

// API 문서 5-1 장르, 5-2 검색, 5-6 차트

export type SearchType = "ALL" | "TRACK" | "ALBUM" | "ARTIST" | "USER";

/** rating은 소곤에 저장된 곡만 있어요 */
export type TrackItem = Track & { rating: RatingSummary | null };
export type AlbumItem = Album & { releaseDate: string | null };
export type ArtistItem = { appleId: string; name: string; artworkUrl: string | null };

/** type별 검색 결과 한 개의 모양 */
export type SearchItems = {
  TRACK: TrackItem;
  ALBUM: AlbumItem;
  ARTIST: ArtistItem;
  USER: UserSummary;
};

/** type=ALL: 종류별 최대 5개 */
export type SearchAll = {
  tracks: TrackItem[];
  albums: AlbumItem[];
  artists: ArtistItem[];
  users: UserSummary[];
  /** Apple 장애로 일부만 왔으면 true */
  partial: boolean;
};

export type SearchPage<T> = Page<T> & { partial: boolean };

export type WeeklyChart = {
  /** 이번 주 월요일 (YYYY-MM-DD) */
  weekStart: string;
  items: { rank: number; track: Track; weeklyRatingCount: number; rating: RatingSummary }[];
};

export type NewReleases = { items: { album: AlbumItem; rating: RatingSummary }[] };

export type GenreDetail = GenreSummary & {
  parent: GenreSummary | null;
  children: GenreSummary[];
  topTags: TagSummary[];
  isFavorite: boolean;
};

export type GenreTrackSort = "POPULAR" | "TOP_RATED" | "LATEST";
/** 7-3 태그의 곡. tagCount는 이 태그를 단 사람 수 */
export type TagTrack = { track: Track; rating: RatingSummary; tagCount: number };

export type GenreTrack = { track: Track; rating: RatingSummary };
