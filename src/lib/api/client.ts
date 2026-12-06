import { getAccessToken } from "@/lib/auth/token";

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
  body?: unknown;
};

/**
 * 소곤 API 호출. 성공이면 data를 꺼내 주고, 실패면 ApiError를 던져요.
 * 204 No Content는 undefined를 돌려줘요.
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  const token = getAccessToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const envelope = (await response.json().catch(() => null)) as ApiEnvelope<unknown> | null;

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
