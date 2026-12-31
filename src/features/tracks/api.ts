import { mockSetWishlist } from "@/features/wishlist/mock";
import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { Page, TagSummary, Track } from "@/lib/api/types";
import { mockPosts, mockSimilar, mockTrackDetail } from "./mock";
import type { MyRating, PostCard, SimilarTrack, TrackDetail } from "./types";

/** 5-3 곡 상세. 없으면 404 TRACK_NOT_FOUND */
export async function getTrack(appleId: string): Promise<TrackDetail> {
  if (USE_MOCK) return mockTrackDetail(appleId);
  return normalizeTrack(await apiFetch<RawTrackDetail>(`/api/tracks/${appleId}`));
}

/** 서버 응답. 가수 이름은 artistDisplayName이고, 아티스트 appleId·많이 붙은 태그·들어볼래요 여부는 아직 오지 않아요 */
type RawTrackDetail = Omit<TrackDetail, "artistName" | "artists" | "topTags" | "inWishlist" | "myRating"> & {
  myRating: Omit<MyRating, "tags"> | null;
  /** 이 곡에 내가 단 태그 */
  myTags?: TagSummary[];
  artistName?: string;
  artistDisplayName?: string;
  artists?: { appleId?: string; name: string; role?: string }[];
  topTags?: TrackDetail["topTags"];
  inWishlist?: boolean;
};

function normalizeTrack({ artistName, artistDisplayName, artists, topTags, inWishlist, myRating, myTags, ...rest }: RawTrackDetail): TrackDetail {
  return {
    ...rest,
    artistName: artistName ?? artistDisplayName ?? "",
    // appleId가 없으면 아티스트 화면으로 보낼 수 없어서 링크 없이 이름만 보여 줘요
    artists: (artists ?? []).flatMap((a) => (a.appleId ? [{ appleId: a.appleId, name: a.name, role: a.role ?? "MAIN" }] : [])),
    myRating: myRating && { ...myRating, tags: (myTags ?? []).map((tag) => tag.name) },
    topTags: topTags ?? [],
    inWishlist: inWishlist ?? false,
  };
}

/** 5-4 비슷한 곡 */
export async function getSimilarTracks(appleId: string, size = 8): Promise<SimilarTrack[]> {
  if (USE_MOCK) return mockSimilar;
  return apiFetch<SimilarTrack[]>(`/api/tracks/${appleId}/similar?size=${size}`);
}

/** 5-5 이 곡이 추천된 글 */
export async function getTrackPosts(appleId: string, size = 3): Promise<PostCard[]> {
  if (USE_MOCK) return mockPosts.slice(0, size);
  const page = await apiFetch<Page<PostCard>>(`/api/tracks/${appleId}/posts?page=0&size=${size}`);
  return page.content;
}

const WISHLIST_LOOKUP_PAGES = 4;

/**
 * 이 곡이 내 들어볼래요에 있는지. 곡 상세 응답에 없어서 내 목록(최근 200곡)에서 찾아요.
 * 곡 상세가 inWishlist를 주기 시작하면 지워도 돼요
 */
export async function isInWishlist(appleId: string): Promise<boolean> {
  if (USE_MOCK) return false;
  for (let page = 0; page < WISHLIST_LOOKUP_PAGES; page++) {
    const result = await apiFetch<Page<{ track: Track }>>(`/api/me/wishlist?filter=ALL&page=${page}&size=50`);
    if (result.content.some((item) => item.track.appleId === appleId)) return true;
    if (!result.hasNext) return false;
  }
  return false;
}

/** 8-1 들어볼래요 담기·빼기. 커뮤니티 글에서 담으면 그 글도 함께 남겨요 */
export async function setWishlist(appleId: string, inWishlist: boolean, postId?: number) {
  if (USE_MOCK) return mockSetWishlist(appleId, inWishlist);
  const body = inWishlist && postId !== undefined ? { source: "COMMUNITY", postId } : undefined;
  await apiFetch<void>(`/api/me/wishlist/${appleId}`, { method: inWishlist ? "PUT" : "DELETE", body });
}
