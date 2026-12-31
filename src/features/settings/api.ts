import { mockMySummary } from "@/features/users/mock";
import { ApiError, apiFetch, USE_MOCK } from "@/lib/api/client";

// API 문서 2장 내 정보·설정

export type PushSettings = { enabled: boolean; like: boolean; comment: boolean; follow: boolean };

/** 2-1 GET /api/me 중 설정 화면에 쓰는 필드 */
export type Account = {
  nickname: string;
  /** 이메일 가입이면 그 이메일, 아니면 처음 연결한 소셜 계정의 이메일 */
  email: string | null;
  pushSettings: PushSettings;
};

let mockPush: PushSettings = { enabled: true, like: true, comment: true, follow: false };
/** 목 계정의 지금 비밀번호 */
const MOCK_PASSWORD = "password1!";

function mockCheckPassword(password: string) {
  if (password !== MOCK_PASSWORD) throw new ApiError(401, "INVALID_CREDENTIALS", "아이디 또는 비밀번호가 올바르지 않습니다.", null);
}

export async function getAccount(): Promise<Account> {
  if (USE_MOCK) return { nickname: mockMySummary().nickname, email: "minji@example.com", pushSettings: mockPush };
  return apiFetch<Account>("/api/me");
}

/** 2-4 알림 설정. 4개를 모두 보내야 해요 */
export async function updatePushSettings(settings: PushSettings) {
  if (USE_MOCK) {
    mockPush = settings;
    return;
  }
  await apiFetch<PushSettings>("/api/me/push-settings", { method: "PUT", body: settings });
}

/** 2-3 비밀번호 변경. 성공하면 모든 기기에서 로그아웃돼요. 소셜로만 가입했으면 400 NO_PASSWORD */
export async function changePassword(currentPassword: string, newPassword: string) {
  if (USE_MOCK) return mockCheckPassword(currentPassword);
  await apiFetch<void>("/api/me/password", { method: "PUT", body: { currentPassword, newPassword } });
}

/** 2-6 탈퇴. 비밀번호가 있는 계정인데 password를 안 보내면 탈퇴하지 않고 400 INVALID_INPUT이 와요 */
export async function withdraw(input: { password?: string; reason?: string }) {
  if (USE_MOCK) {
    if (!input.password) throw new ApiError(400, "INVALID_INPUT", "요청 값이 올바르지 않습니다.", null);
    return mockCheckPassword(input.password);
  }
  await apiFetch<void>("/api/me", { method: "DELETE", body: input });
}
