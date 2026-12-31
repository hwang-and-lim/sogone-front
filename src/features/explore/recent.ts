import { useSyncExternalStore } from "react";

// 최근 검색어는 이 브라우저에만 저장해요 (저장하는 API가 없어요). 로그아웃하면 지워요

const KEY = "sogone:recent-searches";
const MAX = 8;
const EMPTY: string[] = [];

const listeners = new Set<() => void>();
let cache: { raw: string | null; list: string[] } = { raw: null, list: EMPTY };

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // 저장소를 막아 둔 브라우저에서는 최근 검색 없이 동작해요
  }
  // 값이 그대로면 같은 배열을 돌려줘야 화면을 다시 그리지 않아요
  if (raw !== cache.raw) cache = { raw, list: parse(raw) };
  return cache.list;
}

function parse(raw: string | null): string[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string").slice(0, MAX) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function write(list: string[]) {
  try {
    if (list.length > 0) localStorage.setItem(KEY, JSON.stringify(list));
    else localStorage.removeItem(KEY);
  } catch {
    // 저장하지 못해도 검색은 계속할 수 있어요
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

export function useRecentSearches() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** 맨 앞에 넣어요. 이미 있으면 앞으로 옮겨요 */
export function addRecentSearch(q: string) {
  write([q, ...read().filter((item) => item !== q)].slice(0, MAX));
}

export function clearRecentSearches() {
  write([]);
}
