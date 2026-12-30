import { mockMyRatings } from "@/features/tracks/mock";
import type { TagChip } from "./api";

export const mockTagChips: TagChip[] = [
  "새벽감성", "비오는날", "어쿠스틱", "퇴근길", "창가", "잔잔한", "드라이브", "집중", "새벽드라이브", "새벽산책",
].map((name, index) => ({ id: index + 1, name, category: "MOOD" }));

export function mockSaveReview(appleId: string, review: string | null, isPublic: boolean) {
  const rating = mockMyRatings.get(appleId);
  if (rating) mockMyRatings.set(appleId, { ...rating, review, isPublic });
}
