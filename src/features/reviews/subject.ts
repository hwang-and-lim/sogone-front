import { getAlbum } from "@/features/albums/api";
import type { AlbumDetail } from "@/features/albums/types";
import { getTrack } from "@/features/tracks/api";
import type { MyRating, TrackDetail } from "@/features/tracks/types";
import type { RatingTarget } from "./api";

/** 리뷰를 쓰는 대상. 곡이면 표지는 그 곡의 앨범 표지예요 */
export type ReviewSubject = {
  target: RatingTarget;
  appleId: string;
  title: string;
  artistName: string;
  cover: { seed: string; artworkUrl: string | null };
};

export function trackSubject(track: TrackDetail): ReviewSubject {
  const { appleId, title, artistName, album } = track;
  return { target: "tracks", appleId, title, artistName, cover: { seed: album.appleId, artworkUrl: album.artworkUrl } };
}

export function albumSubject(album: AlbumDetail): ReviewSubject {
  const { appleId, title, artistDisplayName, artworkUrl } = album;
  return { target: "albums", appleId, title, artistName: artistDisplayName, cover: { seed: appleId, artworkUrl } };
}

export async function getReviewSubject(
  target: RatingTarget,
  appleId: string,
): Promise<{ subject: ReviewSubject; myRating: MyRating | null }> {
  if (target === "albums") {
    const album = await getAlbum(appleId);
    return { subject: albumSubject(album), myRating: album.myRating };
  }
  const track = await getTrack(appleId);
  return { subject: trackSubject(track), myRating: track.myRating };
}
