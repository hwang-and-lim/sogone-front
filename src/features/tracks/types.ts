import type { ArtistRef } from "@/features/artists/components/ArtistLinks";
import type { PostCard } from "@/features/home/types";
import type { RatingSummary, TagSummary, Track, UserSummary } from "@/lib/api/types";

// API 문서 5-3 곡 상세, 5-4 비슷한 곡, 6-1 별점, 6-5 리뷰 목록

/** 자세한 별점. histogram은 별점 1~10(0.5~5.0점) 각각의 개수 */
export type RatingDetail = {
  average: number | null;
  count: number;
  histogram: number[];
  reviewCount: number;
};

export type MyRating = {
  id: number;
  score: number;
  review: string | null;
  isPublic: boolean;
  /** 이 곡에 내가 단 태그 이름. 앨범이면 항상 비어 있어요 */
  tags: string[];
};

export type StreamingLinks = {
  youtubeMusic: string | null;
  melon: string | null;
  appleMusic: string | null;
  spotify: string | null;
};

export type TrackDetail = {
  appleId: string;
  title: string;
  artistName: string;
  artists: ArtistRef[];
  album: { appleId: string; title: string; artworkUrl: string | null; artworkBgColor: string | null };
  genres: { id: number; name: string; slug: string; primary: boolean }[];
  durationMs: number;
  releaseDate: string | null;
  previewUrl: string | null;
  /** 곡이 내려갔으면(available: false) null */
  links: StreamingLinks | null;
  rating: RatingDetail;
  myRating: MyRating | null;
  topTags: (TagSummary & { count: number })[];
  inWishlist: boolean;
  available: boolean;
};

/** 6-1 별점 남기기 응답 */
export type RateResponse = {
  ratingId: number;
  score: number;
  review: string | null;
  isPublic: boolean;
  trackRating: RatingSummary;
  created: boolean;
};

/** 6-5 리뷰 목록의 평가 항목 */
export type ReviewItem = {
  ratingId: number;
  user: UserSummary;
  score: number;
  /** 글 없이 태그만 달았으면 null */
  review: string | null;
  tags: TagSummary[];
  likeCount: number;
  likedByMe: boolean;
  updatedAt: string;
};

export type SimilarTrack = { track: Track; rating: RatingSummary | null };

export type { PostCard };
