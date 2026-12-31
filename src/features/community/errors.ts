import { ApiError } from "@/lib/api/client";

/** 글·댓글 저장 오류를 화면 문구로 바꿔요 */
const MESSAGES: Record<string, string> = {
  INVALID_INPUT: "입력한 내용을 다시 확인해 주세요.",
  INVALID_TAG: "쓸 수 없는 태그가 있어요. 태그를 바꿔 주세요.",
  GENRE_REQUIRED: "장르를 골라 주세요.",
  GENRE_NOT_FOUND: "고른 장르를 쓸 수 없어요. 다른 장르를 골라 주세요.",
  TRACK_NOT_FOUND: "첨부한 곡을 찾을 수 없어요. 빼고 다시 시도해 주세요.",
  ALBUM_NOT_FOUND: "첨부한 앨범을 찾을 수 없어요. 빼고 다시 시도해 주세요.",
  POST_NOT_FOUND: "지워졌거나 볼 수 없는 글이에요.",
  COMMENT_NOT_FOUND: "지워진 댓글이에요.",
  USER_RESTRICTED: "이용이 제한되어 지금은 할 수 없어요.",
  FORBIDDEN: "내가 쓴 것만 바꿀 수 있어요.",
  EXTERNAL_API_UNAVAILABLE: "곡 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
};

export function communityErrorMessage(error: unknown, tooMany = "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.") {
  if (error instanceof ApiError) {
    if (error.code === "TOO_MANY_REQUESTS") return tooMany;
    if (MESSAGES[error.code]) return MESSAGES[error.code];
  }
  return "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
}
