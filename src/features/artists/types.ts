import type { GenreSummary, RatingSummary, Track } from "@/lib/api/types";

// API 문서 5-5 아티스트 상세

export type ArtistAlbum = {
  appleId: string;
  title: string;
  releaseDate: string | null;
  isSingle: boolean;
  artworkUrl: string | null;
  rating: RatingSummary | null;
};

export type ArtistDetail = {
  appleId: string;
  name: string;
  artworkUrl: string | null;
  genres: GenreSummary[];
  stats: { followerCount: number; rating: RatingSummary };
  isFollowing: boolean;
  topTracks: { track: Track; rating: RatingSummary | null; myScore: number | null }[];
  albums: ArtistAlbum[];
  /** 앨범이 더 없으면 null */
  albumsNextCursor: string | null;
  similarArtists: { appleId: string; name: string; artworkUrl: string | null }[];
  /** Apple 장애로 일부 정보만 왔으면 true */
  partial: boolean;
};

export type ArtistAlbumsPage = { albums: ArtistAlbum[]; nextCursor: string | null };
