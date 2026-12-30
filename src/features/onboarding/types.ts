import type { GenreSummary, Track } from "@/lib/api/types";

// API 문서 3장 온보딩, 5-1 장르, 5-2 검색

export type Genre = GenreSummary & {
  children: Genre[];
  /** 장르 카드에 보여 줄 앨범 표지({w}x{h} 템플릿). 백엔드에 추가되기 전이라 없을 수 있어요 */
  artworkUrl?: string | null;
};

export type Artist = { appleId: string; name: string; artworkUrl: string | null };

/** 3-1 장르별 온보딩 아티스트 */
export type GenreArtists = { genre: GenreSummary; artists: Artist[] };

/** 3-3 담은 곡이 어디서 왔는지 */
export type FavoriteSource = "ONBOARDING_SUGGEST" | "ONBOARDING_SEARCH";

export type PickedTrack = Track & { source: FavoriteSource };

export type CompleteOnboardingInput = {
  genreIds: number[];
  artistAppleIds: string[];
  favoriteTracks: { appleId: string; source: FavoriteSource }[];
};
