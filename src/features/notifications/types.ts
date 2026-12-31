import type { UserSummary } from "@/lib/api/types";

// API 문서 13장 알림

export type NotificationType =
  | "POST_LIKE"
  | "REVIEW_LIKE"
  | "COMMENT_LIKE"
  | "COMMENT"
  | "FOLLOW"
  | "REPORT_RESULT"
  | "SANCTION"
  | "TRACK_ERROR_FIXED"
  | "TAG_PROMOTED"
  | "SYSTEM";

export type NotificationTarget = {
  type: "POST" | "COMMENT" | "TRACK_REVIEW" | "ALBUM_REVIEW" | "USER" | "TRACK" | "REPORT" | "TAG";
  id?: number;
  /** 곡·리뷰면 곡이나 앨범의 Apple ID */
  appleId?: string;
  /** 댓글이면 댓글이 있는 글 */
  postId?: number;
};

export type NotificationItem = {
  notificationId: number;
  type: NotificationType;
  /** 행동한 사람. 운영 알림이면 null */
  actor: UserSummary | null;
  target: NotificationTarget | null;
  message: string;
  read: boolean;
  createdAt: string;
};
