"use client";

import { useEffect, useState } from "react";

/** 입력이 멈추고 delay(ms)가 지나면 값을 넘겨줘요. 검색 API는 0.3초 기다렸다가 불러요 */
export function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
