import { getMe, notifyMeChanged } from "@/features/me/api";
import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { Page, Track } from "@/lib/api/types";
import { mockFavoriteTracks, mockFollowUsers, mockProfile, mockRatings, mockSaveFavoriteTracks, mockSetFollow, mockTasteReport, mockUpdateProfile } from "./mock";
import type { FavoriteTrack, FollowKind, FollowUser, RatingsQuery, TasteReport, UserProfile, UserRatingsPage, UserRef } from "./types";

/** 4장 프로필. 없거나 나를 차단한 사용자면 404 USER_NOT_FOUND */
export async function getUserProfile(user: UserRef): Promise<UserProfile> {
  if (USE_MOCK) return mockProfile(user);
  const userId = user === "me" ? (await getMe()).userId : user;
  return apiFetch<UserProfile>(`/api/users/${userId}`);
}

/** 2-2 프로필 수정. 닉네임이 이미 있으면 409 DUPLICATE_NICKNAME. profileImageUrl이 ""이면 사진을 지워요 */
export async function updateProfile(input: { nickname?: string; bio: string; profileImageUrl?: "" }) {
  if (USE_MOCK) mockUpdateProfile(input);
  else await apiFetch<unknown>("/api/me", { method: "PATCH", body: input });
  notifyMeChanged();
}

/** 2-7 프로필 사진 올리기. 바로 내 프로필에 적용돼요 (1시간에 10번까지) */
export async function uploadProfileImage(file: File) {
  if (USE_MOCK) {
    mockUpdateProfile({ profileImageUrl: URL.createObjectURL(file) });
  } else {
    const body = new FormData();
    body.set("file", file);
    await apiFetch<unknown>("/api/me/profile-image", { method: "POST", body });
  }
  notifyMeChanged();
}

/** 여러 번 불러도 결과는 같아요 */
export async function setUserFollow(userId: number, following: boolean) {
  if (USE_MOCK) return mockSetFollow(userId, following);
  await apiFetch<void>(`/api/users/${userId}/follow`, { method: following ? "PUT" : "DELETE" });
}

export async function getFollowUsers(user: UserRef, kind: FollowKind, page: number): Promise<Page<FollowUser>> {
  if (USE_MOCK) return mockFollowUsers(page);
  return apiFetch<Page<FollowUser>>(`/api/users/${user}/${kind}?page=${page}`);
}

/** 8-2 인생곡. 최대 10곡, 순서대로 */
export async function getFavoriteTracks(userId: number): Promise<FavoriteTrack[]> {
  if (USE_MOCK) return mockFavoriteTracks();
  return apiFetch<FavoriteTrack[]>(`/api/users/${userId}/favorite-tracks`);
}

/** 8-2 내 인생곡을 통째로 바꿔요. 보낸 순서가 인생곡 순서예요 */
export async function saveFavoriteTracks(tracks: Track[]) {
  if (USE_MOCK) return mockSaveFavoriteTracks(tracks);
  await apiFetch<unknown>("/api/me/favorite-tracks", { method: "PUT", body: { appleIds: tracks.map(({ appleId }) => appleId) } });
}

/** 6-5 내 평가 목록, 4-3 다른 사람의 평가 목록 */
export async function getUserRatings(user: UserRef, query: RatingsQuery, page: number, size = 24): Promise<UserRatingsPage> {
  if (USE_MOCK) return mockRatings(query, page, size);
  const params = new URLSearchParams({ type: query.type, sort: query.sort, page: String(page), size: String(size) });
  if (user === "me") {
    if (query.score) params.set("score", String(query.score));
    return apiFetch<UserRatingsPage>(`/api/me/ratings?${params}`);
  }
  if (query.reviewOnly) params.set("reviewOnly", "true");
  return apiFetch<UserRatingsPage>(`/api/users/${user}/ratings?${params}`);
}

/** 11장 취향 리포트 (나만 볼 수 있어요) */
export async function getTasteReport(): Promise<TasteReport> {
  if (USE_MOCK) return mockTasteReport();
  return apiFetch<TasteReport>("/api/me/taste-report");
}
