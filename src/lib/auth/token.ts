// access token은 메모리에만 둬요 (0-5: 웹은 refresh token을 HttpOnly 쿠키로 받음).
// 새로고침하면 사라지므로 화면을 열 때 session.ts의 restoreSession으로 복구해요.

let accessToken: string | null = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}
