import { apiFetch, USE_MOCK } from "@/lib/api/client";
import { mockHome } from "./mock";
import type { HomeResponse, ImpressionAction } from "./types";

/** 9-1 홈 화면 전체 */
export async function getHome(): Promise<HomeResponse> {
  if (USE_MOCK) return structuredClone(mockHome);
  return apiFetch<HomeResponse>("/api/home");
}

/** 8-1 들어볼래요 담기 */
export async function addToWishlist(appleId: string) {
  if (USE_MOCK) return;
  await apiFetch<void>(`/api/me/wishlist/${appleId}`, {
    method: "PUT",
    body: { source: "RECOMMENDATION" },
  });
}

/** 8-1 들어볼래요 빼기 */
export async function removeFromWishlist(appleId: string) {
  if (USE_MOCK) return;
  await apiFetch<void>(`/api/me/wishlist/${appleId}`, { method: "DELETE" });
}

/** 9-4 추천 반응 기록. 실패해도 사용자에게 알리지 않아요 */
export function reportImpression(impressionId: number, action: ImpressionAction) {
  if (USE_MOCK) return;
  apiFetch<void>(`/api/recommendations/impressions/${impressionId}/action`, {
    method: "POST",
    body: { action },
  }).catch(() => {});
}
