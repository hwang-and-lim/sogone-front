import { mockMyRatings, mockTrackDetail } from "@/features/tracks/mock";
import type { AlbumDetail } from "./types";

const TITLES = ["창문을 열면", "늦은 오후의 창", "바깥", "저녁 산책", "우리가 모르는 계절", "불 꺼진 방", "손등의 빛", "다시 바깥"];

/** 어떤 appleId로 들어와도 같은 앨범을 보여 줘요 */
export function mockAlbumDetail(appleId: string): AlbumDetail {
  const { rating, links } = mockTrackDetail(appleId);
  return {
    appleId,
    title: "바깥",
    artistDisplayName: "온정원",
    artists: [{ appleId: "159260351", name: "온정원" }],
    releaseDate: "2024-11-06",
    copyright: "℗ 2024 온정원",
    trackCount: 10,
    single: false,
    artworkUrl: null,
    tracks: TITLES.map((title, index) => ({
      appleId: `album-track-${index + 1}`,
      title,
      artistDisplayName: index === 4 ? "온정원 & 해원" : "온정원",
      discNumber: index < 6 ? 1 : 2,
      trackNumber: index < 6 ? index + 1 : index - 5,
      durationMs: 177000 + index * 19000,
      previewUrl: null,
      rating: index === 7 ? { average: null, count: 0 } : { average: 4.4 - index / 10, count: 96 - index },
      myScore: null,
    })),
    links: links!,
    rating,
    myRating: mockMyRatings.get(appleId) ?? null,
    partial: false,
  };
}
