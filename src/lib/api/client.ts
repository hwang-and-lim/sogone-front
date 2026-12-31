import { getAccessToken, setAccessToken } from "@/lib/auth/token";

/** NEXT_PUBLIC_API_BASE_URL이 없으면 목 데이터를 써요 (백엔드 연동 전) */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
export const USE_MOCK = API_BASE_URL === "";

/** 0-3 응답 껍데기 */
type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

type ApiErrorData = {
  code: string;
  message: string;
  restrictedUntil?: string;
  fieldErrors?: unknown;
};

export class ApiError extends Error {
  readonly status: number;
  /** data.code — 클라이언트는 이 값으로 분기해요 */
  readonly code: string;
  readonly data: ApiErrorData | null;

  constructor(status: number, code: string, message: string, data: ApiErrorData | null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

type ApiFetchOptions = Omit<RequestInit, "body"> & {
  /** FormData는 그대로, 나머지는 JSON으로 보내요 */
  body?: unknown;
};

/** 토큰을 재발급하면 다시 시도할 오류 코드 (0-5) */
const RETRY_CODES = new Set(["UNAUTHORIZED", "TOKEN_EXPIRED", "INVALID_TOKEN"]);

/**
 * 소곤 API 호출. 성공이면 data를 꺼내 주고, 실패면 ApiError를 던져요.
 * 본문이 없는 성공 응답(204, 일부 201·202)은 undefined를 돌려줘요.
 * 로그인이 풀렸으면(401) 토큰을 한 번 재발급하고 다시 불러요. 재발급도 실패하면 로그인 화면으로 보내요.
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  try {
    return await request<T>(path, options);
  } catch (error) {
    const isAuthPath = path.startsWith("/api/auth/");
    if (!(error instanceof ApiError) || error.status !== 401 || !RETRY_CODES.has(error.code) || isAuthPath) {
      throw error;
    }
    if (!(await reissueToken())) {
      redirectToLogin();
      throw error;
    }
    return request<T>(path, options);
  }
}

type TokenResponse = { accessToken: string; isNewUser: boolean };

let reissuing: Promise<boolean> | null = null;

/** 1-5 토큰 재발급. 웹은 refresh token을 쿠키로 보내요. 동시에 여러 번 불려도 한 번만 요청해요 */
export function reissueToken() {
  reissuing ??= request<TokenResponse>("/api/auth/reissue", { method: "POST" })
    .then(({ accessToken }) => {
      setAccessToken(accessToken);
      return true;
    })
    .catch(() => {
      setAccessToken(null);
      return false;
    })
    .finally(() => {
      reissuing = null;
    });
  return reissuing;
}

function redirectToLogin() {
  if (typeof window === "undefined" || window.location.pathname === "/login") return;
  // React 밖(API 클라이언트)이라 라우터를 못 써요. 새로 불러와서 메모리 상태도 비워요
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/login");
}

/** JSON이 아니면(게이트웨이 오류 페이지 등) null */
function parseEnvelope(text: string) {
  try {
    return JSON.parse(text) as ApiEnvelope<unknown>;
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: ApiFetchOptions): Promise<T> {
  const { body, headers, ...rest } = options;
  const token = getAccessToken();
  const isForm = body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    // refresh token 쿠키를 주고받아요
    credentials: "include",
    ...rest,
    headers: {
      // 파일의 Content-Type은 구분값(boundary)이 필요해서 브라우저가 넣어요
      ...(body !== undefined && !isForm && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  if (response.ok && text === "") {
    return undefined as T;
  }

  const envelope = parseEnvelope(text);

  if (!response.ok || !envelope?.success) {
    const data = (envelope?.data ?? null) as ApiErrorData | null;
    throw new ApiError(
      response.status,
      data?.code ?? "UNKNOWN",
      data?.message ?? envelope?.message ?? "요청을 처리하지 못했어요.",
      data,
    );
  }

  return envelope.data as T;
}
