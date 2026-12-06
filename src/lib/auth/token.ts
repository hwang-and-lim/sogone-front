// access token은 메모리에만 둬요 (0-5: 웹은 refresh token을 HttpOnly 쿠키로 받음).
// 로그인·재발급은 별도 이슈에서 붙여요.

let accessToken: string | null = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}
