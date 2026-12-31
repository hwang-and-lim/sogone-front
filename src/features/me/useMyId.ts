import { useEffect, useState } from "react";
import { getMe } from "./api";

// 목록의 줄마다 확인해도 한 번만 물어봐요. 로그아웃하면 화면을 새로 불러와서 함께 지워져요
let request: Promise<number> | null = null;

function getMyId() {
  request ??= getMe().then(
    (me) => me.userId,
    (error: unknown) => {
      request = null;
      throw error;
    },
  );
  return request;
}

/** 내 사용자 번호. 확인하기 전이거나 실패하면 null */
export function useMyId() {
  const [id, setId] = useState<number | null>(null);
  useEffect(() => {
    let ignore = false;
    getMyId().then(
      (value) => !ignore && setId(value),
      () => {},
    );
    return () => {
      ignore = true;
    };
  }, []);
  return id;
}
