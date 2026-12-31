import { mockMyRatings, mockReviews } from "@/features/tracks/mock";
import type { ReviewItem } from "@/features/tracks/types";
import type { Page } from "@/lib/api/types";
import type { ReviewSort, TagChip } from "./api";

export const mockTagChips: TagChip[] = [
  "새벽감성", "비오는날", "어쿠스틱", "퇴근길", "창가", "잔잔한", "드라이브", "집중", "새벽드라이브", "새벽산책",
].map((name, index) => ({ id: index + 1, name, category: "MOOD" }));

export function mockRate(appleId: string, score: number) {
  mockMyRatings.set(appleId, { id: 1, review: null, isPublic: true, tags: [], ...mockMyRatings.get(appleId), score });
  return { ratingId: 1 };
}

export function mockDeleteRating(appleId: string) {
  mockMyRatings.delete(appleId);
}

export function mockSaveReview(appleId: string, review: string | null, isPublic: boolean) {
  const rating = mockMyRatings.get(appleId);
  if (rating) mockMyRatings.set(appleId, { ...rating, review, isPublic });
}

export function mockSaveTags(appleId: string, tags: string[], isPublic: boolean) {
  const rating = mockMyRatings.get(appleId);
  if (rating) mockMyRatings.set(appleId, { ...rating, tags, isPublic });
}

// 더 보기를 확인할 수 있게 한 페이지(20개)보다 많이 만들어요
const allReviews: ReviewItem[] = [
  ...mockReviews,
  ...Array.from({ length: 22 }, (_, index) => ({
    ...mockReviews[index % mockReviews.length],
    ratingId: 100 + index,
    likeCount: index % 10,
    updatedAt: new Date(Date.UTC(2026, 10, 21 + (index % 9))).toISOString(),
  })),
];

export function mockReviewPage(sort: ReviewSort, page: number, size: number): Page<ReviewItem> {
  const sorted = [...allReviews].sort((a, b) =>
    sort === "POPULAR" ? b.likeCount - a.likeCount : b.updatedAt.localeCompare(a.updatedAt),
  );
  const content = sorted.slice(page * size, (page + 1) * size);
  return { content, page, size, totalElements: sorted.length, hasNext: (page + 1) * size < sorted.length };
}

export function mockReviewLike(ratingId: number, liked: boolean) {
  const review = allReviews.find((item) => item.ratingId === ratingId);
  if (!review) return { likeCount: 0, liked };
  if (review.likedByMe !== liked) review.likeCount += liked ? 1 : -1;
  review.likedByMe = liked;
  return { likeCount: review.likeCount, liked };
}
