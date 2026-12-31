import { apiFetch, USE_MOCK } from "@/lib/api/client";
import type { Page } from "@/lib/api/types";
import { mockWishlist } from "./mock";
import type { WishlistFilter, WishlistItem } from "./types";

/** 8-1 들어볼래요 목록. 최근에 담은 순으로 와요 */
export async function getWishlist(filter: WishlistFilter, page: number): Promise<Page<WishlistItem>> {
  if (USE_MOCK) return mockWishlist(filter, page);
  return apiFetch<Page<WishlistItem>>(`/api/me/wishlist?filter=${filter}&page=${page}&size=20`);
}
