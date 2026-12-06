import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { Page } from "@/lib/api/types";
import { mockPosts, mockReviews, mockSimilar, mockTrackDetail } from "./mock";
import type { PostCard, RateResponse, ReviewItem, SimilarTrack, TrackDetail } from "./types";

/** 5-3 곡 상세. 없으면 404 TRACK_NOT_FOUND */
export async function getTrack(appleId: string): Promise<TrackDetail> {
  if (USE_MOCK) return mockTrackDetail(appleId);
  return normalizeTrack(await apiFetch<RawTrackDetail>(`/api/tracks/${appleId}`));
}

/** 실제 서버 응답은 문서와 조금 달라요 (artistDisplayName, appleId 없는 artists, 비로그인 때 빠지는 필드) */
type RawTrackDetail = Omit<TrackDetail, "artistName" | "artists" | "topTags" | "inWishlist"> & {
  artistName?: string;
  artistDisplayName?: string;
  artists?: { appleId?: string; name: string; role?: string }[];
  topTags?: TrackDetail["topTags"];
  inWishlist?: boolean;
};

function normalizeTrack({ artistName, artistDisplayName, artists, topTags, inWishlist, ...rest }: RawTrackDetail): TrackDetail {
  return {
    ...rest,
    artistName: artistName ?? artistDisplayName ?? "",
    // appleId가 없으면 아티스트 화면으로 보낼 수 없어서 링크 없이 이름만 보여 줘요
    artists: (artists ?? []).flatMap((a) => (a.appleId ? [{ appleId: a.appleId, name: a.name, role: a.role ?? "MAIN" }] : [])),
    topTags: topTags ?? [],
    inWishlist: inWishlist ?? false,
  };
}

/** 5-4 비슷한 곡 */
export async function getSimilarTracks(appleId: string, size = 8): Promise<SimilarTrack[]> {
  if (USE_MOCK) return mockSimilar;
  return apiFetch<SimilarTrack[]>(`/api/tracks/${appleId}/similar?size=${size}`);
}

/** 6-5 리뷰 목록 (인기순 첫 페이지) */
export async function getTopReviews(appleId: string, size = 3): Promise<ReviewItem[]> {
  if (USE_MOCK) return mockReviews.slice(0, size);
  const page = await apiFetch<Page<ReviewItem>>(`/api/tracks/${appleId}/reviews?sort=POPULAR&page=0&size=${size}`);
  return page.content;
}

/** 5-5 이 곡이 추천된 글 */
export async function getTrackPosts(appleId: string, size = 3): Promise<PostCard[]> {
  if (USE_MOCK) return mockPosts.slice(0, size);
  const page = await apiFetch<Page<PostCard>>(`/api/tracks/${appleId}/posts?page=0&size=${size}`);
  return page.content;
}

/** 6-1 별점 남기기·바꾸기. score는 1~10 */
export async function rateTrack(appleId: string, score: number): Promise<{ ratingId: number; score: number }> {
  if (USE_MOCK) return { ratingId: 1, score };
  return apiFetch<RateResponse>(`/api/tracks/${appleId}/rating`, {
    method: "PUT",
    body: { score, source: "TRACK_PAGE" },
  });
}

/** 6-2 별점 삭제 (리뷰·태그도 함께 지워져요) */
export async function deleteRating(appleId: string) {
  if (USE_MOCK) return;
  await apiFetch<void>(`/api/tracks/${appleId}/rating`, { method: "DELETE" });
}

/** 8-1 들어볼래요 담기·빼기 */
export async function setWishlist(appleId: string, inWishlist: boolean) {
  if (USE_MOCK) return;
  await apiFetch<void>(`/api/me/wishlist/${appleId}`, { method: inWishlist ? "PUT" : "DELETE" });
}
