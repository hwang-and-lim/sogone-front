import type { NotificationItem } from "./types";

/** 알림을 누르면 갈 주소. 갈 곳이 없는 알림(신고 결과·제재·태그)이면 null */
export function notificationHref({ type, target }: NotificationItem): string | null {
  // 제재 알림은 내 프로필을 가리키는데, 가도 볼 내용이 없어요
  if (!target || type === "SANCTION") return null;
  switch (target.type) {
    case "POST":
      return target.id ? `/community/posts/${target.id}${type === "COMMENT" ? "#comments" : ""}` : null;
    case "COMMENT":
      return target.postId ? `/community/posts/${target.postId}#comments` : null;
    case "TRACK_REVIEW":
      return target.appleId ? `/tracks/${target.appleId}/reviews` : null;
    case "ALBUM_REVIEW":
      return target.appleId ? `/albums/${target.appleId}/reviews` : null;
    case "TRACK":
      return target.appleId ? `/tracks/${target.appleId}` : null;
    case "USER":
      return target.id ? `/users/${target.id}` : null;
    default:
      return null;
  }
}

const DAY = 86_400_000;

/** 오늘·최근 7일·이전으로 묶어요. 알림이 없는 묶음은 빼요 */
export function groupByDate(items: NotificationItem[]) {
  const today = new Date().setHours(0, 0, 0, 0);
  const groups = [
    { title: "오늘", from: today },
    { title: "최근 7일", from: today - 6 * DAY },
    { title: "이전", from: -Infinity },
  ].map(({ title, from }) => ({ title, from, items: [] as NotificationItem[] }));
  for (const item of items) {
    const time = new Date(item.createdAt).getTime();
    groups.find(({ from }) => time >= from)?.items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}
