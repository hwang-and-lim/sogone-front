import type { Track } from "@/lib/api/types";
import type { HomeResponse, PostAttachment, RecommendationItem } from "./types";

// 백엔드 연동 전까지 쓰는 목 데이터. 모양은 API 문서 9-1과 같아요.

let nextId = 1;

function track(title: string, artistName: string, albumTitle = title): Track {
  const appleId = String(1_440_000_000 + nextId++);
  return { appleId, title, artistName, albumTitle, artworkUrl: null, previewUrl: null };
}

function item(t: Track, average: number, count: number, reason: string): RecommendationItem {
  return {
    impressionId: 90_000 + nextId++,
    track: t,
    rating: { average, count },
    reason,
    myScore: null,
    inWishlist: false,
  };
}

function attach(tracks: Track[]): PostAttachment[] {
  return tracks.map((t, index) => ({
    position: index + 1,
    kind: "TRACK",
    album: null,
    track: t,
    authorScore: 10,
    myScore: null,
    inWishlist: false,
  }));
}

const sameTracks = {
  wind: track("바람의 방향", "해원"),
  bread: track("소금빵", "모래사장밴드"),
  paperMoon: track("Paper Moon", "Lune"),
  swallow: track("물수제비", "한결"),
  mailbox: track("느린 우체통", "코튼클럽"),
  green: track("초록 신호", "이른아침"),
};

export const mockHome: HomeResponse = {
  greeting: { nickname: "민지", ratingCount: 142 },
  today: {
    date: "2026-12-06",
    items: [
      item(
        track("늦은 오후의 창", "온정원", "바깥"),
        4.1,
        1284,
        "최근 4점 이상 준 포크 곡들과 결이 비슷해요",
      ),
    ],
  },
  sections: [
    {
      section: "FOR_YOU",
      title: "민지님이 좋아할 곡",
      items: [
        item(track("파란 소음", "무드살롱"), 4.4, 812, "좋아하는 아티스트 무드살롱"),
        item(track("정류장에서 만나", "새벽세탁소"), 4.1, 233, "최근 즐겨 평가한 장르: 인디"),
        item(track("오래된 필름", "이서하"), 4.3, 521, "4점 이상 준 곡들과 비슷해요"),
        item(track("주말 오후 세 시", "윤가을"), 4.0, 198, "좋아하는 아티스트 윤가을"),
        item(track("Late Bloom", "KIRA"), 4.2, 402, "최근 즐겨 평가한 장르: R&B"),
        item(sameTracks.wind, 3.9, 117, "4점 이상 준 곡들과 비슷해요"),
      ],
    },
    {
      section: "SIMILAR_TO",
      title: "5점을 준 「물결」과 비슷한 곡",
      baseTrack: { appleId: "1440000999", title: "물결" },
      items: [
        item(sameTracks.wind, 3.9, 117, "「물결」과 비슷해요"),
        item(sameTracks.bread, 4.0, 88, "「물결」과 비슷해요"),
        item(sameTracks.paperMoon, 4.2, 301, "「물결」과 비슷해요"),
        item(sameTracks.swallow, 4.1, 76, "「물결」과 비슷해요"),
        item(sameTracks.mailbox, 3.8, 64, "「물결」과 비슷해요"),
        item(sameTracks.green, 4.0, 92, "「물결」과 비슷해요"),
      ],
    },
  ],
  community: {
    title: "커뮤니티 인기 추천",
    posts: [
      {
        postId: 88,
        type: "RECOMMEND",
        genre: { id: 3, name: "재즈", slug: "jazz" },
        title: "비 오는 날 퇴근길에 듣는 재즈 몇 곡",
        bodyPreview: "",
        user: { userId: 7, nickname: "밤산책러", profileImageUrl: null, hitRate: 4.3 },
        attachments: attach([
          track("Blue Hour", "도시의밤"),
          sameTracks.paperMoon,
          track("가로등 아래", "윤슬"),
          track("Rainy Cab", "Midnight Lane"),
          track("젖은 우산", "한결"),
        ]),
        tags: [{ id: 3, name: "비오는날" }],
        likeCount: 214,
        commentCount: 18,
        wishlistCount: 40,
        likedByMe: false,
        createdAt: "2026-12-05T11:00:00Z",
      },
      {
        postId: 91,
        type: "RECOMMEND",
        genre: { id: 5, name: "R&B", slug: "rnb" },
        title: "요즘 계속 반복해서 듣는 국내 R&B 신보",
        bodyPreview: "",
        user: { userId: 12, nickname: "소울한스푼", profileImageUrl: null, hitRate: 4.0 },
        attachments: attach([
          track("노을 드라이브", "SORA"),
          track("주말 오후 세 시", "윤가을"),
          sameTracks.swallow,
        ]),
        tags: [],
        likeCount: 187,
        commentCount: 9,
        wishlistCount: 22,
        likedByMe: false,
        createdAt: "2026-12-05T08:00:00Z",
      },
      {
        postId: 95,
        type: "RECOMMEND",
        genre: { id: 1, name: "인디·록", slug: "indie-rock" },
        title: "첫 소절부터 좋은 인디 밴드 노래 모아봤어요",
        bodyPreview: "",
        user: { userId: 21, nickname: "여름잠", profileImageUrl: null, hitRate: 4.2 },
        attachments: attach([
          track("정류장에서 만나", "새벽세탁소"),
          sameTracks.wind,
          track("오래된 필름", "이서하"),
          track("여름 방학", "모래사장밴드"),
          track("초여름", "이른아침"),
          track("미열", "무드살롱"),
          track("반딧불", "코튼클럽"),
          track("유리컵", "해원"),
        ]),
        tags: [],
        likeCount: 152,
        commentCount: 11,
        wishlistCount: 30,
        likedByMe: false,
        createdAt: "2026-12-04T13:00:00Z",
      },
    ],
  },
};
