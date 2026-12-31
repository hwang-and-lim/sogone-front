import { clearReported } from "@/features/moderation/hidden";
import { clearRecentSearches } from "@/features/explore/recent";
import { apiFetch, USE_MOCK } from "@/lib/api/client";
import { rememberMockSession } from "@/lib/auth/session";
import { setAccessToken } from "@/lib/auth/token";

// API 문서 1장 인증

type TokenResponse = { accessToken: string; isNewUser: boolean };

const PLATFORM = "WEB";

/** 로그인·가입이 끝나면 토큰을 저장하고, 온보딩이 필요한지 돌려줘요 */
function saveToken({ accessToken, isNewUser }: TokenResponse) {
  setAccessToken(accessToken);
  rememberMockSession(true);
  return { isNewUser };
}

/** 1-3 이메일 로그인 */
export async function login(email: string, password: string) {
  if (USE_MOCK) return saveToken({ accessToken: "mock-token", isNewUser: false });
  return saveToken(
    await apiFetch<TokenResponse>("/api/auth/login", {
      method: "POST",
      body: { email, password, platform: PLATFORM },
    }),
  );
}

/**
 * 1-4 소셜 로그인·가입. 카카오(웹)는 인가 코드(code)와 그때 쓴 콜백 주소(redirectUri), Google·Apple은 ID 토큰(token)을 보내요.
 * 처음이면 가입하고 isNewUser: true가 와요
 */
export async function socialLogin(
  provider: "kakao" | "google" | "apple",
  credential: { code?: string; redirectUri?: string; token?: string; nickname?: string | null },
) {
  if (USE_MOCK) return saveToken({ accessToken: "mock-token", isNewUser: false });
  return saveToken(
    await apiFetch<TokenResponse>(`/api/auth/social/${provider}`, {
      method: "POST",
      body: {
        token: credential.token,
        code: credential.code,
        redirectUri: credential.redirectUri,
        nickname: credential.nickname,
        platform: PLATFORM,
      },
    }),
  );
}

/** 1-3 이메일 가입. 1-1에서 인증을 마친 이메일만 가입할 수 있어요 */
export async function signup(input: { email: string; password: string; nickname: string }) {
  if (USE_MOCK) return saveToken({ accessToken: "mock-token", isNewUser: true });
  return saveToken(
    await apiFetch<TokenResponse>("/api/auth/signup", {
      method: "POST",
      body: { ...input, platform: PLATFORM },
    }),
  );
}

/** 1-1 이메일 인증 코드 보내기 (10분 동안 유효) */
export async function sendEmailCode(email: string) {
  if (USE_MOCK) return;
  await apiFetch<null>("/api/auth/email/send-code", { method: "POST", body: { email } });
}

/** 1-1 인증 코드 확인. 맞으면 10분 안에 가입해야 해요 */
export async function verifyEmailCode(email: string, code: string) {
  if (USE_MOCK) return;
  await apiFetch<null>("/api/auth/email/verify", { method: "POST", body: { email, code } });
}

/** 1-2 닉네임 중복 확인. 이미 있으면 409 DUPLICATE_NICKNAME */
export async function checkNickname(nickname: string) {
  if (USE_MOCK) return;
  await apiFetch<null>(`/api/auth/nickname?nickname=${encodeURIComponent(nickname)}`);
}

/** 1-5 로그아웃 (이 기기). 항상 성공해요 */
export async function logout() {
  if (!USE_MOCK) {
    await apiFetch<null>("/api/auth/logout", { method: "POST" }).catch(() => {});
  }
  setAccessToken(null);
  rememberMockSession(false);
  // 같은 브라우저를 쓰는 다른 사람에게 보이지 않게
  clearRecentSearches();
  clearReported();
}
