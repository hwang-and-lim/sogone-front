import { mockArtistTracks, mockGenres, mockSearchArtists } from "@/features/onboarding/mock";
import type { ArtistAlbum, ArtistAlbumsPage, ArtistDetail } from "./types";

const following = new Set<string>();

export function mockFollow(appleId: string, follow: boolean) {
  if (follow) following.add(appleId);
  else following.delete(appleId);
}

const album = (index: number, title: string): ArtistAlbum => ({
  appleId: `artist-album-${index + 1}`,
  title,
  releaseDate: `${2024 - index}-11-06`,
  isSingle: index % 3 === 1,
  artworkUrl: null,
  rating: index % 4 === 3 ? null : { average: 4.2, count: 30 },
});

/** 어떤 appleId로 들어와도 같은 아티스트를 보여 줘요 */
export function mockArtistDetail(appleId: string): ArtistDetail {
  const isFollowing = following.has(appleId);
  return {
    appleId,
    name: "온정원",
    artworkUrl: null,
    genres: mockGenres.slice(0, 1).map(({ id, name, slug }) => ({ id, name, slug })),
    stats: { followerCount: 21000 + Number(isFollowing), rating: { average: 4.1, count: 8214 } },
    isFollowing,
    topTracks: mockArtistTracks(["온정원"]).map((track, index) => ({
      track,
      rating: index % 4 === 3 ? null : { average: 4.3 - index / 10, count: 100 },
      myScore: null,
    })),
    albums: ["바깥", "겨울 편지", "작은 방", "창가", "빈 정류장", "파란 소음", "저녁 산책", "여름의 끝"].map((title, index) => album(index, title)),
    albumsNextCursor: "next",
    similarArtists: mockSearchArtists("").slice(1, 11),
    partial: false,
  };
}

export function mockArtistAlbums(): ArtistAlbumsPage {
  return { albums: ["첫 번째 데모", "오래된 노래"].map((title, index) => album(index + 8, title)), nextCursor: null };
}
