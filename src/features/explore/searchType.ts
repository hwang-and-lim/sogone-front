import type { SearchType } from "./types";

export const SEARCH_TABS: { type: SearchType; label: string }[] = [
  { type: "ALL", label: "전체" },
  { type: "TRACK", label: "곡" },
  { type: "ALBUM", label: "앨범" },
  { type: "ARTIST", label: "아티스트" },
  { type: "USER", label: "사용자" },
];

export function toSearchType(value: string | undefined): SearchType {
  return SEARCH_TABS.find((tab) => tab.type === value)?.type ?? "ALL";
}
