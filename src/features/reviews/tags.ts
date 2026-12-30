export const MAX_TAGS = 5;
export const MAX_TAG_LENGTH = 15;

/** 서버(API 문서 7장)와 같은 규칙으로 태그 이름을 정리해요: 앞의 #과 앞뒤 공백 제거, 연속 공백은 하나, 영문 소문자 */
export function normalizeTag(raw: string) {
  return raw.trim().replace(/^#+/, "").trim().replace(/\s+/g, " ").toLowerCase();
}

/** 이모지도 한 글자로 세요 (서버와 같은 방식) */
export function tagLength(name: string) {
  return [...name].length;
}
