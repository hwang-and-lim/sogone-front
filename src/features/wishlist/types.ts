import type { Track } from "@/lib/api/types";

// API 문서 8-1 들어볼래요

export type WishlistFilter = "UNRATED" | "RATED" | "ALL";

export type WishlistItem = {
  track: Track;
  /** 담은 곳. 곡 상세처럼 따로 남기지 않은 곳이면 null */
  source: "RECOMMENDATION" | "COMMUNITY" | "AUTO_OUTBOUND" | null;
  addedAt: string;
  /** 평가했으면 내 별점 (1~10) */
  myScore: number | null;
};
