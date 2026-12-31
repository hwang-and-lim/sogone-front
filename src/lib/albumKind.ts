/** 앨범 종류. 싱글인데 single이 false로 올 때가 있어서, Apple이 제목 끝에 붙이는 "- Single", "- EP"도 봐요 */
export function albumKind(title: string, single: boolean) {
  if (single || title.endsWith(" - Single")) return "싱글";
  if (title.endsWith(" - EP")) return "EP";
  return "앨범";
}
