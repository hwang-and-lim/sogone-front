import { apiFetch, USE_MOCK } from "@/lib/api/client";

// API 문서 2-1 GET /api/me 중 헤더에 쓰는 필드만

export type Me = {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
  unreadNotificationCount: number;
};

export async function getMe(): Promise<Me> {
  if (USE_MOCK) {
    return { userId: 1, nickname: "민지", profileImageUrl: null, unreadNotificationCount: 3 };
  }
  return apiFetch<Me>("/api/me");
}
