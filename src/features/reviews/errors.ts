import { ApiError } from "@/lib/api/client";

/** 리뷰·태그 저장 오류를 화면 문구로 바꿔요 */
const MESSAGES: Record<string, string> = {
  INVALID_TAG: "쓸 수 없는 태그가 있어요. 태그를 바꿔 주세요.",
  INVALID_INPUT: "입력한 내용을 다시 확인해 주세요.",
  REVIEW_REMOVED: "운영자가 지운 리뷰는 다시 쓸 수 없어요.",
  USER_RESTRICTED: "이용이 제한되어 지금은 리뷰를 쓸 수 없어요.",
  TOO_MANY_REQUESTS: "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.",
  TRACK_NOT_FOUND: "곡을 찾을 수 없어요.",
  ALBUM_NOT_FOUND: "앨범을 찾을 수 없어요.",
};

export function reviewErrorMessage(error: unknown) {
  const known = error instanceof ApiError ? MESSAGES[error.code] : undefined;
  return known ?? "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
}

export function likeErrorMessage(error: unknown) {
  const code = error instanceof ApiError ? error.code : "";
  if (code === "USER_RESTRICTED") return "이용이 제한되어 지금은 누를 수 없어요.";
  if (code === "REVIEW_NOT_FOUND") return "지워진 리뷰예요.";
  return "반영하지 못했어요. 다시 눌러 주세요.";
}
