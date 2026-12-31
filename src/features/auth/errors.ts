import { ApiError } from "@/lib/api/client";

/** 인증 API 오류 코드를 화면 문구로 바꿔요 */
const MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "이메일 또는 비밀번호가 맞지 않아요.",
  ACCOUNT_LOCKED: "여러 번 틀려서 계정이 잠겼어요. 1시간 뒤에 다시 시도해 주세요.",
  INVALID_EMAIL: "이메일 형식을 확인해 주세요.",
  NOT_VERIFY_EMAIL: "이메일 인증을 먼저 마쳐 주세요.",
  NO_MATCH_CODE: "인증 코드가 맞지 않아요.",
  TOO_MANY_ATTEMPTS: "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.",
  TOO_MANY_REQUESTS: "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.",
  INVALID_INPUT: "입력한 내용을 다시 확인해 주세요.",
  DUPLICATE_EMAIL: "이미 가입한 이메일이에요.",
  DUPLICATE_NICKNAME: "이미 쓰고 있는 닉네임이에요.",
  USER_RESTRICTED: "이용이 제한된 계정이에요.",
  INVALID_SOCIAL_TOKEN: "로그인 정보를 확인하지 못했어요. 다시 시도해 주세요.",
  UNSUPPORTED_PROVIDER: "지원하지 않는 로그인 방법이에요.",
  EXTERNAL_API_UNAVAILABLE: "로그인 서비스에 잠시 연결할 수 없어요. 잠시 후 다시 시도해 주세요.",
};

export function authErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    return MESSAGES[error.code] ?? error.message;
  }
  return "요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.";
}
