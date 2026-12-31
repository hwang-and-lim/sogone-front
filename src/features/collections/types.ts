import type { RatingSummary, Track, UserSummary } from "@/lib/api/types";

// API 문서 10장 컬렉션

/** 10-1 컬렉션 카드 */
export type CollectionCard = {
  collectionId: number;
  title: string;
  description: string | null;
  isPublic: boolean;
  itemCount: number;
  /** 앞 4곡의 앨범아트 */
  coverArtworkUrls: (string | null)[];
  user: UserSummary;
  /** 내 컬렉션을 containsTrack으로 불렀을 때만 와요 */
  containsTrack?: boolean;
};

export type CollectionItem = {
  track: Track;
  rating: RatingSummary | null;
  /** 내가 준 별점 (1~10) */
  myScore: number | null;
};

/** 10-3 컬렉션 상세. 최대 200곡이라 한 번에 와요 */
export type CollectionDetail = {
  collectionId: number;
  title: string;
  description: string | null;
  isPublic: boolean;
  itemCount: number;
  user: UserSummary;
  isMine: boolean;
  items: CollectionItem[];
};

export type CollectionInput = { title: string; description: string; isPublic: boolean };
export type CollectionSort = "POPULAR" | "LATEST";

export const MAX_ITEMS = 200;
