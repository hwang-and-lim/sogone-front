"use client";

import { useCallback, useEffect, useState } from "react";

type AsyncState<T> =
  | { status: "loading"; data: null; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: null; error: unknown };

/** 클라이언트에서 한 번 불러오는 데이터. reload()를 부르면 지금 내용을 보여 준 채로 다시 불러와요. 토큰이 브라우저 메모리에 있어서 로그인 API는 여기서 불러요 */
export function useAsync<T>(fetcher: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({
    status: "loading",
    data: null,
    error: null,
  });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetcher().then(
      (data) => !ignore && setState({ status: "success", data, error: null }),
      (error: unknown) => !ignore && setState({ status: "error", data: null, error }),
    );
    return () => {
      ignore = true;
    };
  }, [fetcher, version]);

  const reload = useCallback(() => setVersion((prev) => prev + 1), []);
  return { ...state, reload };
}
