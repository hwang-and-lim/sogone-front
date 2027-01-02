import { mockArtistTracks } from "@/features/onboarding/mock";
import { ApiError } from "@/lib/api/client";
import type { Page, UserSummary, Track } from "@/lib/api/types";
import type { FavoriteTrack, FollowUser, RatingsQuery, TasteReport, UserProfile, UserRating, UserRatingsPage, UserRef } from "./types";

const me = { nickname: "민지", bio: "새벽에 듣는 인디", profileImageUrl: "" };
const following = new Set<number>([3]);
const blocked = new Map<number, string>([[9, "2026-11-20T09:00:00Z"]]);

const NAMES = ["민지", "새벽산책", "포크덕후", "하루한곡", "LP수집가", "재즈고양이"];
const nameOf = (userId: number) => NAMES[(userId - 1) % NAMES.length];

/** 1번이 나, 9번은 내가 차단한 사용자, 404번은 없는 사용자 */
export function mockProfile(user: UserRef): UserProfile {
  const userId = user === "me" ? 1 : Number(user);
  if (userId === 404) throw new ApiError(404, "USER_NOT_FOUND", "사용자를 찾을 수 없습니다.", null);
  const isMe = userId === 1;
  return {
    userId,
    nickname: isMe ? me.nickname : nameOf(userId),
    bio: isMe ? me.bio || null : "하루에 한 곡씩 들어요",
    profileImageUrl: isMe ? me.profileImageUrl || null : null,
    stats: { ratingCount: 142, reviewCount: 38, followerCount: 56 + Number(following.has(userId)), followingCount: 41, hitRate: isMe ? 4.2 : null },
    isFollowing: following.has(userId),
    isBlocked: blocked.has(userId),
    isMe,
  };
}

export function mockUpdateProfile(input: Partial<typeof me>) {
  if (input.nickname === "새벽산책") throw new ApiError(409, "DUPLICATE_NICKNAME", "이미 존재하는 닉네임입니다.", null);
  Object.assign(me, input);
}

export const mockMySummary = () => ({ nickname: me.nickname, profileImageUrl: me.profileImageUrl || null });

export function mockSetFollow(userId: number, follow: boolean) {
  if (follow) following.add(userId);
  else following.delete(userId);
}

export function mockBlock(userId: number, block: boolean) {
  if (!block) return void blocked.delete(userId);
  blocked.set(userId, new Date().toISOString());
  following.delete(userId);
}

export function mockBlockedUsers(): Page<UserSummary & { blockedAt: string }> {
  const content = [...blocked].map(([userId, blockedAt]) => ({ userId, nickname: nameOf(userId), profileImageUrl: null, blockedAt }));
  return { content, page: 0, size: 20, totalElements: content.length, hasNext: false };
}

export function mockFollowUsers(page: number): Page<FollowUser> {
  const content = [1, 2, 3, 4, 5].map((n) => {
    const userId = page * 5 + n;
    return { userId, nickname: nameOf(userId), profileImageUrl: null, isFollowing: following.has(userId) };
  });
  return { content, page, size: 5, totalElements: 10, hasNext: page === 0 };
}

const tracks = mockArtistTracks(["온정원", "무드살롱", "이서하"]);
let favorites = tracks.slice(0, 7);

export function mockFavoriteTracks(): FavoriteTrack[] {
  return favorites.map((track, index) => ({ position: index + 1, track }));
}

export function mockSaveFavoriteTracks(next: Track[]) {
  favorites = next;
}

const ratings: UserRating[] = Array.from({ length: 30 }, (_, index) => ({
  ratingId: index + 1,
  score: 10 - (index % 6),
  review: index % 3 === 0 ? "첫 소절부터 마음에 들었어요. 비 오는 날 창가에서 듣기 좋아요." : null,
  tags: index % 3 === 1 ? [{ id: 1, name: "새벽감성" }] : [],
  isPublic: index % 6 !== 0,
  updatedAt: new Date(Date.UTC(2026, 11, 30 - (index % 28))).toISOString(),
  track: tracks[index % tracks.length],
  album: null,
}));

export function mockRatings({ type, sort, score, reviewOnly }: RatingsQuery, page: number, size: number): UserRatingsPage {
  const all = type === "TRACK" ? ratings : ratings.slice(0, 5).map((item) => ({ ...item, track: null, album: { ...item.track!, title: item.track!.albumTitle } }));
  const scoreCounts = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i + 1), all.filter((item) => item.score === i + 1).length]));
  const matched = all.filter((item) => (!score || item.score === score) && (!reviewOnly || item.review || item.tags.length > 0));
  if (sort !== "LATEST") matched.sort((a, b) => (sort === "SCORE_DESC" ? b.score - a.score : a.score - b.score));
  const start = page * size;
  return { content: matched.slice(start, start + size), page, size, totalElements: matched.length, hasNext: start + size < matched.length, scoreCounts };
}

export function mockTasteReport(): TasteReport {
  return {
    level: "DETAILED",
    ratingCount: 142,
    scoreDistribution: { histogram: [3, 5, 9, 16, 28, 23, 24, 16, 11, 7], average: 3.2, tendency: "BALANCED" },
    topGenres: ["인디", "R&B", "포크", "재즈", "K-Pop"].map((name, index) => ({ genre: { id: index + 1, name }, ratio: [0.34, 0.22, 0.18, 0.12, 0.08][index] })),
    keyword: "새벽감성 인디 디거",
  };
}
