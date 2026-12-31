import { apiFetch, USE_MOCK } from "./client";

// API 문서 8-3 듣기 기록. 취향 계산에 쓰는 신호예요

export type ListenService = "YOUTUBE_MUSIC" | "MELON" | "APPLE_MUSIC" | "SPOTIFY";
export type ListenScreen = "TRACK" | "ALBUM" | "HOME" | "ONBOARDING" | "COMMUNITY" | "WISHLIST";

type ListenEvent = { appleId: string; screen: ListenScreen } & (
  | { eventType: "PREVIEW_PLAY" }
  | { eventType: "OUTBOUND_CLICK"; service: ListenService }
);

/** 실패해도 사용자에게 알리지 않아요 */
export function reportListen(event: ListenEvent) {
  if (USE_MOCK) return;
  // keepalive: 다른 앱으로 넘어가도 요청이 끊기지 않게 해요
  apiFetch<void>("/api/events/listen", { method: "POST", body: event, keepalive: true }).catch(() => {});
}
