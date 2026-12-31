import { useSyncExternalStore } from "react";

const EMPTY: string[] = [];

/** 이 브라우저에만 저장하는 글자 목록. 저장소를 막아 둔 브라우저에서는 늘 빈 목록이에요 */
export function createStoredList(key: string, max: number) {
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; list: string[] } = { raw: null, list: EMPTY };

  const parse = (raw: string | null): string[] => {
    try {
      const value: unknown = JSON.parse(raw ?? "[]");
      return Array.isArray(value) ? value.filter((item) => typeof item === "string").slice(0, max) : EMPTY;
    } catch {
      return EMPTY;
    }
  };

  const read = () => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      // 저장소를 막아 둔 브라우저
    }
    // 값이 그대로면 같은 배열을 돌려줘야 화면을 다시 그리지 않아요
    if (raw !== cache.raw) cache = { raw, list: parse(raw) };
    return cache.list;
  };

  const write = (list: string[]) => {
    try {
      if (list.length > 0) localStorage.setItem(key, JSON.stringify(list));
      else localStorage.removeItem(key);
    } catch {
      // 저장하지 못해도 화면은 계속 쓸 수 있어요
    }
    listeners.forEach((notify) => notify());
  };

  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    window.addEventListener("storage", notify);
    return () => {
      listeners.delete(notify);
      window.removeEventListener("storage", notify);
    };
  };

  return {
    use: () => useSyncExternalStore(subscribe, read, () => EMPTY),
    /** 맨 앞에 넣어요. 이미 있으면 앞으로 옮겨요 */
    add: (value: string) => write([value, ...read().filter((item) => item !== value)].slice(0, max)),
    remove: (value: string) => write(read().filter((item) => item !== value)),
    clear: () => write([]),
  };
}
