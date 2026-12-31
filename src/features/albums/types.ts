import type { ArtistRef } from "@/features/artists/components/ArtistLinks";
import type { MyRating, RatingDetail, StreamingLinks } from "@/features/tracks/types";
import type { RatingSummary } from "@/lib/api/types";

// API 문서 5-4 앨범 상세

export type AlbumTrack = {
  appleId: string;
  title: string;
  artistDisplayName: string;
  discNumber: number | null;
  trackNumber: number | null;
  durationMs: number | null;
  previewUrl: string | null;
  rating: RatingSummary;
  myScore: number | null;
};

export type AlbumDetail = {
  appleId: string;
  title: string;
  artistDisplayName: string;
  artists: ArtistRef[];
  releaseDate: string | null;
  copyright: string | null;
  /** 전체 곡 수. 지역 제한 등으로 tracks보다 많을 수 있어요 */
  trackCount: number | null;
  single: boolean;
  artworkUrl: string | null;
  tracks: AlbumTrack[];
  links: StreamingLinks;
  rating: RatingDetail;
  myRating: MyRating | null;
  /** Apple 장애로 일부 정보만 왔으면 true */
  partial: boolean;
};
