import { createStoredList } from "@/lib/storedList";

// 최근 검색어는 이 브라우저에만 저장해요 (저장하는 API가 없어요). 로그아웃하면 지워요
const recent = createStoredList("sogone:recent-searches", 8);

export const useRecentSearches = recent.use;
export const addRecentSearch = recent.add;
export const clearRecentSearches = recent.clear;
