"use client";

import { useEffect, useState } from "react";

type AsyncState<T> =
  | { status: "loading"; data: null; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: null; error: unknown };

/** 클라이언트에서 한 번 불러오는 데이터. 토큰이 브라우저 메모리에 있어서 로그인 API는 여기서 불러요 */
export function useAsync<T>(fetcher: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({
    status: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    let ignore = false;
    fetcher().then(
      (data) => !ignore && setState({ status: "success", data, error: null }),
      (error: unknown) => !ignore && setState({ status: "error", data: null, error }),
    );
    return () => {
      ignore = true;
    };
  }, [fetcher]);

  return state;
}
