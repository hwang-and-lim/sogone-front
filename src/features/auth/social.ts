// 소셜 로그인 시작하기 (API 문서 1-4). 브라우저에서만 불러요.
// 카카오·Google은 그 서비스 화면으로 이동했다가 /oauth/redirect/{provider}로 돌아와요.
// Apple은 돌아올 때 POST(form_post)로 와서, 팝업으로 받아요.

export type SocialProvider = "kakao" | "google" | "apple";

/** 클라이언트 ID는 브라우저 주소에 그대로 드러나는 값이라 비밀이 아니에요 */
const CLIENT_IDS: Record<SocialProvider, string> = {
  kakao: process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY ?? "",
  google: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "",
  apple: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID ?? "",
};

/** Apple은 https 주소만 등록할 수 있어서 따로 받아요 */
const APPLE_REDIRECT_URI = process.env.NEXT_PUBLIC_APPLE_REDIRECT_URI ?? "";

export function isSocialConfigured(provider: SocialProvider) {
  if (provider === "apple") return CLIENT_IDS.apple !== "" && APPLE_REDIRECT_URI !== "";
  return CLIENT_IDS[provider] !== "";
}

/** 돌아올 주소. 카카오는 백엔드의 KAKAO_REDIRECT_URIS에도 등록돼 있어야 해요 */
export function redirectUri(provider: "kakao" | "google") {
  return `${window.location.origin}/oauth/redirect/${provider}`;
}

// 다른 사이트가 만든 로그인 응답을 받지 않도록, 떠나기 전에 state를 적어 두고 돌아와서 맞춰 봐요
const STATE_KEY = "sogone:oauth-state";

function randomString() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function rememberState(provider: SocialProvider) {
  const state = randomString();
  sessionStorage.setItem(STATE_KEY, `${provider}:${state}`);
  return state;
}

/** 돌아온 state가 떠날 때 적어 둔 것과 같은지. 한 번 쓰면 지워요 */
export function consumeState(provider: SocialProvider, state: string | null) {
  const saved = sessionStorage.getItem(STATE_KEY);
  sessionStorage.removeItem(STATE_KEY);
  return state !== null && saved === `${provider}:${state}`;
}

export function startKakaoLogin() {
  const params = new URLSearchParams({
    client_id: CLIENT_IDS.kakao,
    redirect_uri: redirectUri("kakao"),
    response_type: "code",
    state: rememberState("kakao"),
  });
  window.location.assign(`https://kauth.kakao.com/oauth/authorize?${params}`);
}

export function startGoogleLogin() {
  const params = new URLSearchParams({
    client_id: CLIENT_IDS.google,
    redirect_uri: redirectUri("google"),
    // 백엔드는 ID 토큰을 받아서 Google 공개 키로 확인해요
    response_type: "id_token",
    scope: "openid email profile",
    nonce: randomString(),
    state: rememberState("google"),
    prompt: "select_account",
  });
  window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}

type AppleSignInResponse = {
  authorization: { id_token: string; code: string; state?: string };
  user?: { name?: { firstName?: string; lastName?: string } };
};

declare global {
  interface Window {
    AppleID?: {
      auth: {
        init: (config: Record<string, unknown>) => void;
        signIn: () => Promise<AppleSignInResponse>;
      };
    };
  }
}

const APPLE_SCRIPT = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/ko_KR/appleid.auth.js";

function loadAppleScript() {
  if (window.AppleID) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = APPLE_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("APPLE_SCRIPT_FAILED"));
    document.head.appendChild(script);
  });
}

/** 사용자가 팝업을 닫았으면 null */
export async function signInWithApple(): Promise<{ token: string; nickname: string | null } | null> {
  await loadAppleScript();
  const state = rememberState("apple");
  window.AppleID!.auth.init({
    clientId: CLIENT_IDS.apple,
    scope: "name email",
    redirectURI: APPLE_REDIRECT_URI,
    state,
    nonce: randomString(),
    usePopup: true,
  });

  try {
    const response = await window.AppleID!.auth.signIn();
    if (!consumeState("apple", response.authorization.state ?? null)) throw new Error("STATE_MISMATCH");
    // 이름은 처음 로그인할 때만 와요
    const name = response.user?.name;
    const nickname = [name?.lastName, name?.firstName].filter(Boolean).join("") || null;
    return { token: response.authorization.id_token, nickname };
  } catch (error) {
    if (isAppleCancel(error)) return null;
    throw error;
  }
}

function isAppleCancel(error: unknown) {
  const code = (error as { error?: string } | null)?.error;
  return code === "popup_closed_by_user" || code === "user_cancelled_authorize";
}
