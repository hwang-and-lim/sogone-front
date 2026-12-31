import { notifyMeChanged } from "@/features/me/api";
import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { Page } from "@/lib/api/types";
import { mockMarkRead, mockNotifications } from "./mock";
import type { NotificationItem } from "./types";

/** 13-1 알림 목록. 최근 90일까지 최신순으로 와요 */
export async function getNotifications(page: number): Promise<Page<NotificationItem>> {
  if (USE_MOCK) return mockNotifications(page);
  return apiFetch<Page<NotificationItem>>(`/api/notifications?page=${page}&size=20`);
}

/** 읽음으로 바꾸고, 헤더의 안 읽은 표시를 새로 불러오게 해요 */
export async function markRead(notificationId: number) {
  if (USE_MOCK) mockMarkRead(notificationId);
  else await apiFetch<void>(`/api/notifications/${notificationId}/read`, { method: "PUT" });
  notifyMeChanged();
}

export async function markAllRead() {
  if (USE_MOCK) mockMarkRead();
  else await apiFetch<void>("/api/notifications/read-all", { method: "PUT" });
  notifyMeChanged();
}
