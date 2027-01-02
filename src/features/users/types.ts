import type { Page, TagSummary, Track, UserSummary } from "@/lib/api/types";

/** 누구의 화면인지. 마이 화면은 "me" */
export type UserRef = string;

/** API 문서 4장 프로필 */
export type UserProfile = UserSummary & {
  bio: string | null;
  stats: {
    ratingCount: number;
    reviewCount: number;
    followerCount: number;
    followingCount: number;
    /** 내가 추천한 곡에 다른 사람들이 준 평균 별점(화면값). 아직 적으면 null */
    hitRate: number | null;
  };
  isFollowing: boolean;
  isBlocked: boolean;
  isMe: boolean;
};

export type FollowUser = UserSummary & { isFollowing: boolean };
export type FollowKind = "followers" | "following";

export const MAX_FAVORITE_TRACKS = 10;

/** 8-2 인생곡 */
export type FavoriteTrack = { position: number; track: Track };

export type RatingType = "TRACK" | "ALBUM";
export type RatingSort = "LATEST" | "SCORE_DESC" | "SCORE_ASC";

/** 6-5 평가 항목. type에 따라 track이나 album 중 하나만 있어요 */
export type UserRating = {
  ratingId: number;
  score: number;
  /** 다른 사람의 나만 보기 리뷰면 null */
  review: string | null;
  tags: TagSummary[];
  isPublic: boolean;
  updatedAt: string;
  track: Track | null;
  album: { appleId: string; title: string; artistName: string; artworkUrl: string | null } | null;
};

/** scoreCounts는 필터와 상관없이 전체 기준 ("1"~"10" → 개수) */
export type UserRatingsPage = Page<UserRating> & { scoreCounts: Record<string, number> };

export type RatingsQuery = {
  type: RatingType;
  sort: RatingSort;
  /** 내 목록에서만 쓸 수 있어요 */
  score?: number | null;
  /** 다른 사람의 목록에서만 쓸 수 있어요 */
  reviewOnly?: boolean;
};

/** 11장 취향 리포트 중 마이 화면에 쓰는 필드. 평가 30개 전에는(LOCKED) 분포와 장르가 없어요 */
export type TasteReport = {
  level: "LOCKED" | "BASIC" | "DETAILED";
  ratingCount: number;
  nextLevel?: { requiredCount: number; remaining: number };
  scoreDistribution?: { histogram: number[]; average: number | null; tendency: "GENEROUS" | "BALANCED" | "STRICT" };
  topGenres?: { genre: { id: number; name: string }; ratio: number }[];
  /** 평가 100개부터 와요 */
  keyword?: string;
};
