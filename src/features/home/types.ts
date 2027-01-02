import type { Album, GenreSummary, RatingSummary, TagSummary, Track } from "@/lib/api/types";

// API 문서 9-1 GET /api/home

export type RecommendationItem = {
  impressionId: number;
  track: Track;
  rating: RatingSummary | null;
  reason: string;
  myScore: number | null;
  inWishlist: boolean;
};

export type RecommendationSectionType = "FOR_YOU" | "SIMILAR_TO" | "GENRE";

export type RecommendationSection = {
  section: RecommendationSectionType;
  title: string;
  baseTrack?: { appleId: string; title: string };
  genre?: { id: number; slug: string };
  items: RecommendationItem[];
};

/** 12-1 글 카드 */
export type PostAttachment =
  | {
      position: number;
      kind: "TRACK";
      track: Track;
      album: null;
      /** 글쓴이가 준 별점 (1~10) */
      authorScore: number | null;
      myScore: number | null;
      /** 로그인하지 않았으면 null */
      inWishlist: boolean | null;
    }
  | {
      position: number;
      kind: "ALBUM";
      track: null;
      album: Album;
      authorScore: number | null;
    };

export type PostCard = {
  postId: number;
  type: "RECOMMEND" | "REQUEST" | "TALK";
  genre: GenreSummary | null;
  title: string;
  bodyPreview: string;
  user: { userId: number; nickname: string; profileImageUrl: string | null; hitRate: number | null };
  attachments: PostAttachment[];
  tags: TagSummary[];
  likeCount: number;
  commentCount: number;
  wishlistCount: number;
  likedByMe: boolean;
  createdAt: string;
};

export type HomeResponse = {
  greeting: { nickname: string; ratingCount: number };
  today: { date: string; items: RecommendationItem[] };
  sections: RecommendationSection[];
  /** 서버는 보내 주지만 홈에는 보여 주지 않아요 */
  community: { section?: "COMMUNITY"; title: string; posts: PostCard[] };
  /** 추천 후보 계산이 아직 안 끝났으면 true (sections는 빈 배열) */
  preparing?: boolean;
};

/** 9-4 추천 반응 */
export type ImpressionAction = "CLICK" | "PREVIEW" | "WISHLIST" | "RATE" | "DISMISS";
