"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { restoreSession } from "@/lib/auth/session";

const AuthReadyContext = createContext(false);

/** 로그인 확인이 끝났는지. 헤더처럼 먼저 그려 두는 부분이 로그인 API를 부를 때 기다리는 데 써요 */
export function useAuthReady() {
  return useContext(AuthReadyContext);
}

/**
 * 로그인해야 볼 수 있는 영역을 감싸요. 로그인 전이면 로그인 화면으로 보내요.
 * 감싼 것 중 RequireAuth 바깥(헤더 등)은 서버에서 바로 그려지고, 안쪽은 확인이 끝난 뒤 그려져요.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let ignore = false;
    restoreSession().then((ok) => {
      if (ignore) return;
      if (ok) setReady(true);
      else router.replace("/login");
    });
    return () => {
      ignore = true;
    };
  }, [router]);

  return <AuthReadyContext value={ready}>{children}</AuthReadyContext>;
}

/** 로그인 확인이 끝나야 보여 주는 부분. 확인하는 동안에는 로딩 표시만 보여요 */
export function RequireAuth({ children }: { children: ReactNode }) {
  if (!useAuthReady()) {
    return (
      <div role="status" aria-label="로그인 확인 중" className="grid flex-1 place-items-center">
        <span className="size-6 animate-spin rounded-full border-2 border-ink/15 border-t-accent" />
      </div>
    );
  }
  return <>{children}</>;
}

/** 전체를 로그인 확인 뒤에 보여 줄 때 */
export function AuthGuard({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <RequireAuth>{children}</RequireAuth>
    </AuthProvider>
  );
}
