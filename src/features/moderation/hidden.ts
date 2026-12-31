import { useSyncExternalStore } from "react";
import { createStoredList } from "@/lib/storedList";
import type { ReportTarget } from "./types";

// 서버는 차단한 사용자의 글만 빼 줘요. 내가 신고한 글은 이 브라우저에서 숨기고, 로그아웃하면 지워요
const reported = createStoredList("sogone:reported", 300);
export const clearReported = reported.clear;

const keyOf = (type: ReportTarget["type"], id: number) => `${type}:${id}`;

/** 이미 불러온 목록에서도 바로 빠지게, 이번에 차단한 사용자를 기억해요 */
let blocked: ReadonlySet<number> = new Set();
const NONE: ReadonlySet<number> = new Set();
const listeners = new Set<() => void>();

export function setBlockedLocally(userId: number, isBlocked: boolean) {
  const next = new Set(blocked);
  if (isBlocked) next.add(userId);
  else next.delete(userId);
  blocked = next;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

/** 사용자 신고는 숨기지 않아요. 보고 싶지 않으면 차단할 수 있어요 */
export function hideReported({ type, id }: ReportTarget) {
  if (type !== "USER") reported.add(keyOf(type, id));
}

export function showReported(type: ReportTarget["type"], id: number) {
  reported.remove(keyOf(type, id));
}

export type HiddenBy = "REPORT" | "BLOCK" | null;

/** 숨겨야 하는지, 왜 숨기는지 알려 주는 함수를 돌려줘요 */
export function useHiddenBy() {
  const reportedKeys = reported.use();
  const blockedUsers = useSyncExternalStore(subscribe, () => blocked, () => NONE);
  return (type: ReportTarget["type"], id: number, userId: number | undefined): HiddenBy => {
    if (userId !== undefined && blockedUsers.has(userId)) return "BLOCK";
    return reportedKeys.includes(keyOf(type, id)) ? "REPORT" : null;
  };
}
