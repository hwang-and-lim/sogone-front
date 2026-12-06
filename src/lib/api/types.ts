// API 문서 0-7 공통 타입

/** 곡 요약. artworkUrl은 {w}x{h}가 들어 있는 템플릿 */
export type Track = {
  appleId: string;
  title: string;
  artistName: string;
  albumTitle: string;
  artworkUrl: string | null;
  previewUrl: string | null;
};

export type Album = {
  appleId: string;
  title: string;
  artistName: string;
  artworkUrl: string | null;
};

/** 짧은 별점. average는 화면값(0.5~5.0) */
export type RatingSummary = {
  average: number | null;
  count: number;
};

export type UserSummary = {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
};

export type GenreSummary = {
  id: number;
  name: string;
  slug: string;
};

export type TagSummary = {
  id: number;
  name: string;
};

/** 0-4 페이지 응답 */
export type Page<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  hasNext: boolean;
};
