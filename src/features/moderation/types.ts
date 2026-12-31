// API 문서 14장 신고

export type ReportReason = "SPAM" | "ABUSE" | "HATE" | "PROMO" | "ETC";

export type ReportTarget = {
  type: "POST" | "COMMENT" | "TRACK_REVIEW" | "ALBUM_REVIEW" | "USER" | "COLLECTION";
  /** 리뷰면 평가 번호(ratingId) */
  id: number;
  user: { userId: number; nickname: string };
  /** 신고 창에 보여 줄 글 제목이나 내용 */
  preview?: string | null;
};

export const TARGET_LABELS: Record<ReportTarget["type"], string> = {
  POST: "글",
  COMMENT: "댓글",
  TRACK_REVIEW: "리뷰",
  ALBUM_REVIEW: "리뷰",
  USER: "프로필",
  COLLECTION: "컬렉션",
};
