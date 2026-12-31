import { ApiError } from "@/lib/api/client";

export function searchErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.code === "TOO_MANY_REQUESTS") return "검색을 너무 많이 했어요. 잠시 후 다시 시도해 주세요.";
    if (error.code === "EXTERNAL_API_UNAVAILABLE") return "지금은 음악 정보를 가져올 수 없어요. 잠시 후 다시 시도해 주세요.";
    if (error.code === "INVALID_INPUT") return "검색어를 확인해 주세요.";
  }
  return "검색하지 못했어요. 잠시 후 다시 시도해 주세요.";
}
