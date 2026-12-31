import { mockBlock, mockBlockedUsers } from "@/features/users/mock";
import { ApiError, apiFetch, USE_MOCK } from "@/lib/api/client";
import type { Page, UserSummary } from "@/lib/api/types";
import { setBlockedLocally } from "./hidden";
import type { ReportReason, ReportTarget } from "./types";

const mockReported = new Set<string>();

/** 14-1 신고. 같은 대상은 한 번만 할 수 있어요 (409 ALREADY_REPORTED) */
export async function report(target: ReportTarget, reason: ReportReason, detail: string) {
  if (USE_MOCK) {
    const key = `${target.type}:${target.id}`;
    if (mockReported.has(key)) throw new ApiError(409, "ALREADY_REPORTED", "이미 신고했습니다.", null);
    mockReported.add(key);
    return;
  }
  const body = { targetType: target.type, targetId: target.id, reason, detail: detail || null };
  await apiFetch<{ reportId: number }>("/api/reports", { method: "POST", body });
}

/** 4-7 차단. 서로의 팔로우도 끊겨요. 상대에게는 알리지 않아요 */
export async function blockUser(userId: number) {
  if (USE_MOCK) return mockBlock(userId, true);
  await apiFetch<void>(`/api/users/${userId}/block`, { method: "PUT" });
}

/** 차단을 풀어도 끊긴 팔로우는 돌아오지 않아요 */
export async function unblockUser(userId: number) {
  if (USE_MOCK) mockBlock(userId, false);
  else await apiFetch<void>(`/api/users/${userId}/block`, { method: "DELETE" });
  setBlockedLocally(userId, false);
}

export type BlockedUser = UserSummary & { blockedAt: string };

/** 2-5 내 차단 목록 */
export async function getBlockedUsers(page: number): Promise<Page<BlockedUser>> {
  if (USE_MOCK) return mockBlockedUsers();
  return apiFetch<Page<BlockedUser>>(`/api/me/blocks?page=${page}&size=20`);
}

export function reportErrorMessage(error: unknown) {
  const code = error instanceof ApiError ? error.code : "";
  if (code === "ALREADY_REPORTED") return "이미 신고했어요. 검토 결과는 알림으로 알려 드릴게요.";
  if (code === "CANNOT_REPORT_SELF") return "내가 쓴 것은 신고할 수 없어요.";
  if (code.endsWith("_NOT_FOUND")) return "지워졌거나 볼 수 없어서 신고할 수 없어요.";
  if (code === "INVALID_INPUT") return "입력한 내용을 다시 확인해 주세요.";
  return "신고하지 못했어요. 잠시 후 다시 시도해 주세요.";
}
