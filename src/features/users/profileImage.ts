import { ApiError } from "@/lib/api/client";

export const IMAGE_TYPES = ["image/jpeg", "image/png"];
const MAX_BYTES = 10 * 1024 * 1024;

const WRONG_TYPE = "JPG나 PNG 사진만 올릴 수 있어요.";
const TOO_LARGE = "사진이 너무 커요. 10MB까지 올릴 수 있어요.";

/** 올리기 전에 확인할 수 있는 문제. 없으면 null */
export function checkImage(file: File) {
  if (!IMAGE_TYPES.includes(file.type)) return WRONG_TYPE;
  return file.size > MAX_BYTES ? TOO_LARGE : null;
}

export function uploadErrorMessage(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.code === "INVALID_IMAGE") return WRONG_TYPE;
    if (cause.status === 413) return TOO_LARGE;
    if (cause.status === 429) return "사진을 너무 자주 바꿨어요. 잠시 후 다시 시도해 주세요.";
    if (cause.status === 503) return "지금은 사진을 올릴 수 없어요. 나중에 다시 시도해 주세요.";
  }
  return "사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요.";
}
