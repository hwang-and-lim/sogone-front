import type { Page } from "@/lib/api/types";
import type { NotificationItem } from "./types";

const HOUR = 3_600_000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();
const actor = (userId: number, nickname: string) => ({ userId, nickname, profileImageUrl: null });

const seed: Omit<NotificationItem, "notificationId">[] = [
  { type: "COMMENT", actor: actor(3, "하루끝"), target: { type: "POST", id: 201 }, message: "하루끝님이 회원님의 글에 댓글을 남겼어요", read: false, createdAt: ago(0.03) },
  { type: "POST_LIKE", actor: actor(41, "감자칩"), target: { type: "POST", id: 201 }, message: "감자칩님 외 23명이 회원님의 글을 좋아해요", read: false, createdAt: ago(0.1) },
  { type: "REPORT_RESULT", actor: null, target: { type: "REPORT", id: 7 }, message: "신고하신 내용을 검토해 조치했어요.", read: false, createdAt: ago(30) },
  { type: "FOLLOW", actor: actor(3, "여름잠"), target: { type: "USER", id: 3 }, message: "여름잠님이 회원님을 팔로우해요", read: true, createdAt: ago(50) },
  { type: "COMMENT_LIKE", actor: actor(40, "코튼캔디"), target: { type: "COMMENT", id: 1, postId: 201 }, message: "코튼캔디님이 회원님의 댓글을 좋아해요", read: true, createdAt: ago(80) },
  { type: "REVIEW_LIKE", actor: actor(2, "소울한스푼"), target: { type: "TRACK_REVIEW", id: 1, appleId: "1440000001" }, message: "소울한스푼님이 회원님의 리뷰를 좋아해요", read: true, createdAt: ago(24 * 10) },
  { type: "TRACK_ERROR_FIXED", actor: null, target: { type: "TRACK", id: 1, appleId: "1440000001" }, message: "신고해 주신 '늦은 오후의 창' 곡 정보를 고쳤어요. 고마워요!", read: true, createdAt: ago(24 * 12) },
  { type: "TAG_PROMOTED", actor: null, target: { type: "TAG", id: 4 }, message: "내가 만든 태그 '퇴근길'이(가) 공식 태그가 됐어요.", read: true, createdAt: ago(24 * 20) },
];

let items: NotificationItem[] = seed.map((item, index) => ({ ...item, notificationId: index + 1 }));
const PAGE_SIZE = 5;

export function mockNotifications(page: number): Page<NotificationItem> {
  const start = page * PAGE_SIZE;
  return {
    content: items.slice(start, start + PAGE_SIZE),
    page,
    size: PAGE_SIZE,
    totalElements: items.length,
    hasNext: start + PAGE_SIZE < items.length,
  };
}

/** id가 없으면 모두 읽어요 */
export function mockMarkRead(id?: number) {
  items = items.map((item) => (id === undefined || item.notificationId === id ? { ...item, read: true } : item));
}

export const mockUnreadCount = () => items.filter((item) => !item.read).length;
