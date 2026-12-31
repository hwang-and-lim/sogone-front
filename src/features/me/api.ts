import { mockUnreadCount } from "@/features/notifications/mock";
import { mockMyNickname } from "@/features/users/mock";
import { apiFetch, USE_MOCK } from "@/lib/api/client";

// API 문서 2-1 GET /api/me 중 화면에 쓰는 필드만

export type Me = {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
  unreadNotificationCount: number;
};

export async function getMe(): Promise<Me> {
  if (USE_MOCK) {
    return { userId: 1, nickname: mockMyNickname(), profileImageUrl: null, unreadNotificationCount: mockUnreadCount() };
  }
  return apiFetch<Me>("/api/me");
}

const listeners = new Set<() => void>();

/** 내 정보가 바뀌면 불러요 (헤더처럼 늘 떠 있는 화면이 새로 불러오게). 돌려준 함수를 부르면 그만 들어요 */
export function onMeChanged(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyMeChanged() {
  listeners.forEach((listener) => listener());
}
