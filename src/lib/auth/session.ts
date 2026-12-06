import { reissueToken, USE_MOCK } from "@/lib/api/client";
import { getAccessToken, setAccessToken } from "./token";

// 목 모드에는 refresh token 쿠키가 없어서, 로그인했다는 표시만 탭에 남겨 새로고침 후에도 유지해요
const MOCK_SESSION_KEY = "sogone:mock-session";

export function rememberMockSession(loggedIn: boolean) {
  if (!USE_MOCK || typeof window === "undefined") return;
  if (loggedIn) sessionStorage.setItem(MOCK_SESSION_KEY, "1");
  else sessionStorage.removeItem(MOCK_SESSION_KEY);
}

/**
 * 로그인 상태인지 확인해요.
 * access token은 메모리에만 있어서 새로고침하면 사라지니, 없으면 refresh token 쿠키로 한 번 재발급해 봐요.
 */
export async function restoreSession(): Promise<boolean> {
  if (getAccessToken()) return true;
  if (USE_MOCK) {
    const loggedIn = sessionStorage.getItem(MOCK_SESSION_KEY) === "1";
    if (loggedIn) setAccessToken("mock-token");
    return loggedIn;
  }
  return reissueToken();
}
