import type { Page } from "@/lib/api/types";
import type { WishlistFilter, WishlistItem } from "./types";

const seed = (index: number, title: string, artistName: string, source: WishlistItem["source"], myScore: number | null = null): WishlistItem => ({
  track: { appleId: String(1_440_000_000 + index), title, artistName, albumTitle: title, artworkUrl: null, previewUrl: null },
  source,
  addedAt: new Date(Date.UTC(2026, 11, 28 - index)).toISOString(),
  myScore,
});

const items = [
  seed(1, "골목의 끝", "파도소리", "COMMUNITY"),
  seed(2, "초록 신호", "이른아침", "RECOMMENDATION"),
  seed(3, "Rainy Tuesday", "Moonlit Trio", "AUTO_OUTBOUND"),
  seed(4, "느린 우체통", "코튼클럽", "RECOMMENDATION", 9),
  seed(5, "Paper Moon", "Lune", null),
  seed(6, "새벽 세 시의 문자", "하린", "COMMUNITY"),
  seed(7, "저녁 산책", "이서하", null, 7),
];
const removed = new Set<string>();
const PAGE_SIZE = 4;

export function mockSetWishlist(appleId: string, inWishlist: boolean) {
  if (inWishlist) removed.delete(appleId);
  else removed.add(appleId);
}

export function mockWishlist(filter: WishlistFilter, page: number): Page<WishlistItem> {
  const shown = items.filter(
    ({ track, myScore }) => !removed.has(track.appleId) && (filter === "ALL" || (filter === "RATED") === (myScore !== null)),
  );
  const start = page * PAGE_SIZE;
  return {
    content: shown.slice(start, start + PAGE_SIZE),
    page,
    size: PAGE_SIZE,
    totalElements: shown.length,
    hasNext: start + PAGE_SIZE < shown.length,
  };
}
