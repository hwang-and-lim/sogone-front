"use client";

import { useCallback, useEffect, useState } from "react";

export type AsyncState<T> =
  | { status: "loading"; data: null; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: null; error: unknown };

const LOADING = { status: "loading", data: null, error: null } as const;

/**
 * 클라이언트에서 불러오는 데이터. 토큰이 브라우저 메모리에 있어서 로그인 API는 여기서 불러요.
 * fetcher가 바뀌면(검색어 등) 이전 결과 대신 로딩 상태가 되고, reload()를 부르면 지금 내용을 보여 준 채로 다시 불러와요
 */
export function useAsync<T>(fetcher: () => Promise<T>) {
  // 어느 fetcher의 결과인지 함께 기억해서, 조건이 바뀌었는데 이전 결과를 보여 주지 않게 해요
  const [result, setResult] = useState<{ fetcher: () => Promise<T>; state: AsyncState<T> } | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetcher().then(
      (data) => !ignore && setResult({ fetcher, state: { status: "success", data, error: null } }),
      (error: unknown) => !ignore && setResult({ fetcher, state: { status: "error", data: null, error } }),
    );
    return () => {
      ignore = true;
    };
  }, [fetcher, version]);

  const reload = useCallback(() => setVersion((prev) => prev + 1), []);
  const state: AsyncState<T> = result?.fetcher === fetcher ? result.state : LOADING;
  return { ...state, reload };
}
