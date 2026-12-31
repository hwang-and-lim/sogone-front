import type { Track } from "@/lib/api/types";
import type { MyRating, PostCard, ReviewItem, SimilarTrack, TrackDetail } from "./types";

/** 목 모드에서 남긴 내 평가 (새로고침하면 사라져요) */
export const mockMyRatings = new Map<string, MyRating>();

// 목 데이터는 어떤 appleId로 들어와도 같은 곡을 보여 줘요 (제목만 appleId에 따라 조금 달라져요)
export function mockTrackDetail(appleId: string): TrackDetail {
  return {
    appleId,
    title: "늦은 오후의 창",
    artistName: "온정원",
    artists: [{ appleId: "159260351", name: "온정원", role: "MAIN" }],
    album: { appleId: "1440857781", title: "바깥", artworkUrl: null, artworkBgColor: null },
    genres: [{ id: 1, name: "인디", slug: "indie", primary: true }],
    durationMs: 245000,
    releaseDate: "2024-04-11",
    previewUrl: null,
    links: {
      youtubeMusic: "https://music.youtube.com/search?q=%EB%8A%A6%EC%9D%80%20%EC%98%A4%ED%9B%84%EC%9D%98%20%EC%B0%BD",
      melon: "https://www.melon.com/search/total/index.htm?q=%EB%8A%A6%EC%9D%80%20%EC%98%A4%ED%9B%84%EC%9D%98%20%EC%B0%BD",
      appleMusic: "https://music.apple.com/kr/search?term=%EB%8A%A6%EC%9D%80%20%EC%98%A4%ED%9B%84%EC%9D%98%20%EC%B0%BD",
      spotify: "https://open.spotify.com/search/%EB%8A%A6%EC%9D%80%20%EC%98%A4%ED%9B%84%EC%9D%98%20%EC%B0%BD",
    },
    rating: {
      average: 4.0,
      count: 1284,
      // 1~10점 각각 (5점 38%, 4점 34%, 3점 17%, 2점 7%, 1점 4%). average는 이 분포로 계산한 값
      histogram: [0, 51, 0, 90, 0, 218, 0, 437, 0, 488],
      reviewCount: 312,
    },
    myRating: mockMyRatings.get(appleId) ?? null,
    topTags: [
      { id: 1, name: "새벽감성", count: 14 },
      { id: 2, name: "비오는날", count: 11 },
      { id: 3, name: "어쿠스틱", count: 9 },
      { id: 4, name: "퇴근길", count: 7 },
      { id: 5, name: "창가", count: 5 },
    ],
    inWishlist: false,
    available: true,
  };
}

const user = (userId: number, nickname: string) => ({ userId, nickname, profileImageUrl: null });

export const mockReviews: ReviewItem[] = [
  {
    ratingId: 1,
    user: user(1, "lowtide"),
    score: 9,
    review: "후렴에서 기타가 한 겹 더 쌓이는 순간이 이 곡의 전부. 창문 열어두고 들으면 좋아요.",
    tags: [{ id: 1, name: "새벽감성" }],
    likeCount: 48,
    likedByMe: false,
    updatedAt: "2026-11-20T10:00:00Z",
  },
  {
    ratingId: 2,
    user: user(2, "소울한스푼"),
    score: 8,
    review: null,
    tags: [{ id: 2, name: "비오는날" }, { id: 4, name: "퇴근길" }],
    likeCount: 21,
    likedByMe: false,
    updatedAt: "2026-11-18T10:00:00Z",
  },
  {
    ratingId: 3,
    user: user(3, "여름잠"),
    score: 10,
    review: "가사 없이 흥얼거리는 마지막 30초 때문에 계속 돌려 듣게 돼요.",
    tags: [],
    likeCount: 17,
    likedByMe: false,
    updatedAt: "2026-11-15T10:00:00Z",
  },
];

const track = (appleId: string, title: string, artistName: string): Track => ({
  appleId,
  title,
  artistName,
  albumTitle: title,
  artworkUrl: null,
  previewUrl: null,
});

export const mockSimilar: SimilarTrack[] = [
  ["similar-1", "바람의 방향", "해원", 4.0],
  ["similar-2", "소금빵", "모래사장밴드", 3.8],
  ["similar-3", "Paper Moon", "Lune", 4.3],
  ["similar-4", "물수제비", "한결", 3.9],
  ["similar-5", "느린 우체통", "코튼클럽", 4.1],
].map(([id, title, artist, average]) => ({
  track: track(id as string, title as string, artist as string),
  rating: { average: average as number, count: 20 },
}));

const post = (postId: number, title: string, nickname: string, trackCount: number, likeCount: number): PostCard => ({
  postId,
  type: "RECOMMEND",
  genre: null,
  title,
  bodyPreview: "",
  user: { ...user(postId, nickname), hitRate: null },
  attachments: Array.from({ length: trackCount }, (_, index) => ({
    position: index + 1,
    kind: "TRACK" as const,
    album: null,
    track: track(`post-${postId}-${index}`, title, nickname),
    authorScore: null,
    myScore: null,
    inWishlist: false,
  })),
  tags: [],
  likeCount,
  commentCount: 0,
  wishlistCount: 0,
  likedByMe: false,
  createdAt: "2026-11-20T10:00:00Z",
});

export const mockPosts: PostCard[] = [
  post(1, "비 오는 날 퇴근길에 듣는 재즈 몇 곡", "밤산책러", 5, 214),
  post(2, "요즘 계속 반복해서 듣는 국내 R&B 신보", "소울한스푼", 3, 187),
];
